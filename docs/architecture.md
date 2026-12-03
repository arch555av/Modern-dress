# Modern Dress 2.0 — System Architecture Specification

## 1. Executive Summary & Design Vision

Modern Dress 2.0 is an enterprise-grade virtual fashion studio that merges photo-based virtual try-on (VTON), body pose and silhouette estimation, personalized styling recommendations, deterministic multi-layered outfit building, and a Three.js-based 3D mesh viewer.

The architecture is implemented as a **Domain-Driven Modular Monolith** optimized for developer ergonomics, low operational complexity, and strict provider decoupling. Compute-intensive computer vision and diffusion inference workloads are fully isolated behind an asynchronous job orchestration pipeline.

---

## 2. High-Level System Architecture

```
                          +---------------------------------------+
                          |   User Browser / Client Workspace     |
                          |   (React 18, TypeScript, TailwindCSS) |
                          +-------------------+-------------------+
                                              |
                                              | HTTPS / WSS
                                              v
                          +---------------------------------------+
                          |            Nginx Proxy                |
                          |  - SSL Termination / HTTP/2           |
                          |  - SPA Static Routing & Gzip Cache    |
                          |  - API Reverse Proxy & Buffer Control |
                          +-------------------+-------------------+
                                              |
                                              | Internal Network
                                              v
                          +---------------------------------------+
                          |          FastAPI Application          |
                          |  - Request ID Injection               |
                          |  - JWT Authentication & RBAC          |
                          |  - Pydantic v2 Schema Validation      |
                          |  - Domain Service Layer               |
                          +--------+--------------------+---------+
                                   |                    |
             +---------------------+                    +---------------------+
             |                                                                |
             v                                                                v
+--------------------------+                                      +--------------------------+
|  PostgreSQL 16 Database  |                                      |   Redis 7 In-Memory Hub  |
|  - Users, Profiles       |                                      |  - Session Store         |
|  - Garments & Attributes |                                      |  - Rate Limit Counters   |
|  - TryOn Jobs & Results  |                                      |  - Celery Broker / Queue |
|  - Outfits & Audit Logs  |                                      +-------------+------------+
+--------------------------+                                                    |
             ^                                                                  | Job Dispatch
             |                                                                  v
             |                                                    +--------------------------+
             |                                                    | Celery Async Workers     |
             |                                                    |  - Media Processing      |
             |                                                    |  - Pose & Segmentation   |
             |                                                    |  - Inference Pipeline    |
             +----------------------------------------------------+--------------------------+
                                                                                |
                                     +------------------------------------------+
                                     |
                                     v
                 +--------------------------------------+
                 |         AI Provider Adapters         |
                 +-------------------+------------------+
                                     |
             +-----------------------+-----------------------+
             |                                               |
             v                                               v
+--------------------------+                    +--------------------------+
| Development Adapter      |                    | Production Provider APIs |
|  - Deterministic Mock    |                    |  - Fal.ai (IDM-VTON)     |
|  - Configurable Latency  |                    |  - Replicate (CatVTON)   |
|  - Synthetic Edge Cases  |                    |  - Local Self-Hosted GPU |
+--------------------------+                    +--------------------------+
```

---

## 3. Core Domain Boundaries

The application is structured into strict bounded contexts within the modular monolith:

| Domain | Responsibilities | Core Entities |
| :--- | :--- | :--- |
| **Identity & Access** | Password hashing, token minting/revocation, session checks, role policies. | `User`, `TokenBlacklist`, `ApiKey` |
| **User Profile & Style** | Biometrics, measurements, body shape classifiers, explicit style preferences. | `Profile`, `StylePreferences` |
| **Media Pipeline** | MIME signature validation, image normalization, private MinIO/S3 persistence, signed expiring URLs. | `MediaAsset`, `StorageObject` |
| **Garment Catalog** | SKU management, categories, subcategories, silhouettes, fabric properties, color taxonomy, brand metadata. | `Garment`, `GarmentAttribute`, `GarmentVariant` |
| **Body Understanding** | Pose landmark detection, body segmentation, silhouette contouring, multi-view capture orchestration. | `BodyAnalysis`, `PoseLandmark` |
| **Virtual Try-On (VTON)** | Job creation, parameter normalization, worker scheduling, state transition auditing, artifact storage. | `TryOnJob`, `TryOnResult`, `ModelVersion` |
| **Outfit Composition** | Deterministic layer compatibility rules (Base, Top, Mid-layer, Outerwear, Bottom, Footwear, Accessory). | `Outfit`, `OutfitItem`, `LayerRule` |
| **Stylist & Intelligence**| Grounded catalog search, contextual prompts, LLM attribute synthesis, candidate re-ranking. | `RecommendationBatch`, `FeedbackEvent` |
| **Audit & Telemetry** | Structured JSON logs, latency metrics, inference costs, data retention, GDPR account purge. | `AuditLog`, `JobMetric` |

---

## 4. Asynchronous Job State Machine

To prevent slow external diffusion models or GPU bottlenecks from blocking the web server, all try-on and deep body analysis tasks run asynchronously.

### Job State Transition Diagram

```
       [ Client Submits Try-On Request ]
                       |
                       v
                 +-----------+
                 |  QUEUED   |  <--- Enqueued in Redis with Request ID
                 +-----+-----+
                       |
                       | Worker picks up task
                       v
                +-------------+
        +-----> | PROCESSING  |  <--- Provider generates inference
        |       +------+------+
  Retry |              |
  Limit |       +------+------+
  Not   |       |             |
  Met   v       v             v
    [ RETRY ] [ SUCCESS ]   [ FAILURE ]
                |             |
                |             +---> Try-On Job marked FAILED with Error Code
                v
          [ SUCCEEDED ]
                |
                +---> Pre-signed URLs stored in DB
                +---> Notification emitted via Webhook / SSE
```

### Job Properties & Metadata

Every try-on job and result persists:
1. `job_id`: Globally unique UUIDv4.
2. `request_id`: Tracing correlation ID propagated from client HTTP headers.
3. `status`: Strict enum (`QUEUED`, `PROCESSING`, `SUCCEEDED`, `FAILED`, `CANCELLED`).
4. `provider_metadata`: Provider key, model release version, inference seed, guidance scale, and processing duration (ms).
5. `error_detail`: Structured error taxonomy (e.g., `PERSON_POSE_OCCLUDED`, `GARMENT_UNSUPPORTED_ASPECT_RATIO`, `PROVIDER_TIMEOUT`).

---

## 5. Provider Adapter Pattern

All third-party AI dependencies are isolated behind an abstract interface. The application business logic never imports vendor SDKs directly.

```
                  +--------------------------------+
                  |    BaseTryOnAdapter (ABC)      |
                  +---------------+----------------+
                                  |
            +---------------------+---------------------+
            |                     |                     |
            v                     v                     v
+-----------------------+ +--------------------+ +--------------------+
| DevelopmentAdapter    | | FalAiVtonAdapter   | | ReplicateAdapter   |
| (Local Synthetic Dev) | | (Hosted IDM-VTON)  | | (Hosted CatVTON)   |
+-----------------------+ +--------------------+ +--------------------+
```

### Contract Definition

```python
from abc import ABC, abstractmethod
from typing import Dict, Any, Optional
from app.schemas.tryon import TryOnJobCreate, TryOnExecutionResult

class BaseTryOnAdapter(ABC):
    @abstractmethod
    async def create_job(
        self,
        person_media_url: str,
        garment_media_url: str,
        category: str,
        options: Dict[str, Any]
    ) -> str:
        """Submits inference task to the provider and returns provider job ID."""
        pass

    @abstractmethod
    async def get_job_status(self, provider_job_id: str) -> TryOnExecutionResult:
        """Polls or checks job status and returns normalized status and outputs."""
        pass

    @abstractmethod
    async def cancel_job(self, provider_job_id: str) -> bool:
        """Attempts to cancel in-flight computation."""
        pass
```

---

## 6. Media Pipeline & Storage Isolation

User photos are strictly private and subject to the following validation and isolation pipeline:

```
[ Upload HTTP Multipart ]
         |
         v
[ 1. Magic Bytes Check ]  ---> Rejects non-image binary headers (JPEG, PNG, WEBP allowed)
         |
         v
[ 2. Dimension Bounds ]   ---> Min 512x512, Max 4096x4096, Max File Size 10MB
         |
         v
[ 3. EXIF Sanitization ]  ---> Strips GPS tags, camera serial numbers, and device telemetry
         |
         v
[ 4. MinIO Object Put ]   ---> Encrypted at rest, stored under private UUID path:
                               /{tenant_id}/{user_id}/source/{asset_id}.webp
         |
         v
[ 5. Access Granting ]   ---> Read via pre-signed HMAC URLs with 1-hour expiry
```

---

## 7. Deterministic Outfit Layering Rules

To eliminate nonsensical fashion combinations, the Outfit domain enforces a deterministic layering state matrix:

```
+---------------------------------------------------------------+
| LAYER HIERARCHY MATRIX                                        |
+---------------------------------------------------------------+
| Layer Level | Classification | Max Count | Mutually Exclusive |
|-------------+----------------+-----------+--------------------|
| 1           | Undergarment   | 1         | Body-suits         |
| 2           | Base (T-Shirt) | 1         | Full Dresses       |
| 3           | Mid (Knitwear) | 1         | Full Dresses       |
| 4           | Outerwear      | 1         | -                  |
| 5           | Bottom         | 1         | Full Dresses       |
| 6           | Footwear       | 1         | -                  |
| 7           | Accessories    | 4         | Duplicate slots    |
+---------------------------------------------------------------+
```

---

## 8. Security Architecture & Threat Model

1. **Authentication**: Stateless HMAC-SHA256 JWT tokens. Token expiration enforced; refresh tokens rotated in Redis.
2. **Authorization**: Strict Object-Level Access Control. Users can only query or delete their own `user_id` media and jobs.
3. **Data Erasure (GDPR / CCPA)**: The `/api/v1/users/me` DELETE cascade purges:
   - Database records (User, Profile, TryOn, Outfits, Feedback)
   - MinIO private storage blobs (original photos, intermediate masks, rendered outputs)
   - Redis cached tokens and active queue tasks
4. **AI Safety & Grounding**: LLMs are forbidden from generating arbitrary database queries. The AI Stylist translates user intent into typed SQL filters against existing inventory.
