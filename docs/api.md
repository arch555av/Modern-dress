# Modern Dress 2.0 — REST API Specification (v1)

Base URL: `/api/v1`  
Protocol: HTTPS / JSON  
Standard Headers:
- `Content-Type: application/json`
- `Authorization: Bearer <access_token>`
- `X-Request-ID: <uuid>` (Optional on request, echoed on every response)

---

## 1. Standard Conventions

### Pagination Envelope
All listing endpoints use standard zero-indexed or one-indexed pagination:

```json
{
  "items": [ ... ],
  "pagination": {
    "page": 1,
    "page_size": 20,
    "total_items": 142,
    "total_pages": 8,
    "has_next": true,
    "has_prev": false
  }
}
```

### Error Envelope
All error responses adhere to the unified error schema:

```json
{
  "error": {
    "code": "RESOURCE_NOT_FOUND",
    "message": "The requested garment could not be found or has been deactivated.",
    "details": {
      "garment_id": "018d4512-b14e-7b7e-90e2-a4f6170d4f45"
    },
    "request_id": "req_88f9104b-32ac-469b-8321-df54a107bf41",
    "timestamp": "2026-10-27T10:15:30Z"
  }
}
```

### Common Error Codes

| HTTP Status | Error Code | Description |
| :--- | :--- | :--- |
| `400 Bad Request` | `VALIDATION_FAILED` | Input payload failed Pydantic or schema validation |
| `401 Unauthorized` | `AUTHENTICATION_REQUIRED` | Missing, expired, or invalid JWT token |
| `403 Forbidden` | `INSUFFICIENT_PERMISSIONS` | Role does not allow accessing this resource |
| `404 Not Found` | `RESOURCE_NOT_FOUND` | Specified entity ID does not exist |
| `409 Conflict` | `STATE_CONFLICT` | Garment layer combination is incompatible or duplicate |
| `413 Payload Too Large` | `FILE_SIZE_EXCEEDED` | Uploaded image exceeds the 10MB limit |
| `415 Unsupported Media`| `INVALID_IMAGE_FORMAT` | File is not JPEG, PNG, or WebP |
| `429 Too Many Requests`| `RATE_LIMIT_EXCEEDED` | Request quota per window has been exceeded |
| `502 Bad Gateway` | `AI_PROVIDER_ERROR` | Upstream computer vision / diffusion service failure |

---

## 2. Authentication & Identity

### `POST /api/v1/auth/register`
Creates a new user account with credentials and initializes a default profile.

**Request:**
```json
{
  "email": "fashionista@moderndress.internal",
  "password": "SecurePassword!123",
  "full_name": "Elena Rostova"
}
```

**Response (`201 Created`):**
```json
{
  "user_id": "9a61b8f0-1092-4f32-8df2-6839218d6e3c",
  "email": "fashionista@moderndress.internal",
  "full_name": "Elena Rostova",
  "role": "user",
  "created_at": "2026-10-27T10:00:00Z"
}
```

### `POST /api/v1/auth/login`
Authenticates credentials and returns a JWT bearer access token and refresh token.

**Request:**
```json
{
  "email": "fashionista@moderndress.internal",
  "password": "SecurePassword!123"
}
```

**Response (`200 OK`):**
```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "refresh_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "token_type": "bearer",
  "expires_in": 3600
}
```

### `POST /api/v1/auth/refresh`
Refreshes an expired access token using a valid refresh token.

---

## 3. Profile & Style Preferences

### `GET /api/v1/users/me`
Retrieves the authenticated user's profile, biometrics, and preferences.

### `PUT /api/v1/users/me/preferences`
Updates explicit fashion preferences (preferred sizes, silhouettes, colors, excluded materials).

**Request:**
```json
{
  "preferred_sizes": ["M", "L"],
  "preferred_styles": ["Minimalist", "Old Money", "Architectural"],
  "favorite_colors": ["#000000", "#FFFFFF", "#2F3E46"],
  "excluded_materials": ["Polyester", "Acrylic"],
  "height_cm": 178,
  "weight_kg": 68
}
```

### `DELETE /api/v1/users/me`
Permanently deletes the user account, associated media photos, try-on history, and saved outfits (GDPR / Right to be Forgotten).

---

## 4. Media Management

### `POST /api/v1/media/upload`
Uploads a user photo or garment reference image. Form-data multipart.

**Request:**
- `file`: Binary image data (`image/jpeg`, `image/png`, `image/webp`)
- `asset_type`: `person_full_body` | `garment_flatlay` | `garment_model`

**Response (`201 Created`):**
```json
{
  "media_id": "c71a39d8-94f3-42e1-93e1-38294a8bc19d",
  "asset_type": "person_full_body",
  "mime_type": "image/webp",
  "width": 1080,
  "height": 1920,
  "file_size_bytes": 1420580,
  "url": "https://storage.moderndress.internal/moderndress-media/private/...",
  "created_at": "2026-10-27T10:10:00Z"
}
```

### `GET /api/v1/media/{media_id}`
Retrieves fresh pre-signed URL and validation status for a media asset.

---

## 5. Body Analysis & Pose Estimation

### `POST /api/v1/body-analysis`
Submits a person image for asynchronous pose estimation, body landmark detection, and segmentation masking.

**Request:**
```json
{
  "media_id": "c71a39d8-94f3-42e1-93e1-38294a8bc19d"
}
```

**Response (`202 Accepted`):**
```json
{
  "analysis_id": "78912e84-d19e-4361-92b0-98421c97a911",
  "status": "QUEUED",
  "media_id": "c71a39d8-94f3-42e1-93e1-38294a8bc19d",
  "estimated_duration_seconds": 3
}
```

### `GET /api/v1/body-analysis/{analysis_id}`
Retrieves pose status, landmark coordinates, confidence scores, and segmentation mask URLs.

---

## 6. Garment Catalog

### `GET /api/v1/garments`
Queries the garment catalog with faceted filtering.

**Query Parameters:**
- `page`: Integer (default: 1)
- `page_size`: Integer (default: 20, max: 100)
- `category`: `tops` | `bottoms` | `outerwear` | `dresses` | `footwear` | `accessories`
- `color`: String (e.g., `black`, `navy`, `beige`)
- `size`: String (e.g., `S`, `M`, `L`, `XL`)
- `min_price` / `max_price`: Numeric
- `search`: Keyword string

**Response (`200 OK`):**
```json
{
  "items": [
    {
      "id": "e4b2d182-36c1-4221-a201-9a99f182c121",
      "sku": "MD-TOP-0042",
      "name": "Structured Oversized Wool Blazer",
      "brand": "Atelier Modern",
      "category": "outerwear",
      "subcategory": "blazer",
      "layer_level": 4,
      "price": 380.00,
      "currency": "USD",
      "available_sizes": ["38", "40", "42"],
      "primary_image_url": "https://storage.moderndress.internal/.../blazer_front.webp",
      "transparent_garment_url": "https://storage.moderndress.internal/.../blazer_clean.webp",
      "in_stock": true
    }
  ],
  "pagination": { "page": 1, "page_size": 20, "total_items": 420, "total_pages": 21 }
}
```

### `GET /api/v1/garments/{garment_id}`
Returns complete garment details including fabric composition, care guide, silhouette tags, and 3D mesh assets (if available).

---

## 7. Virtual Try-On (VTON) Engine

### `POST /api/v1/try-on`
Initiates an asynchronous virtual try-on render job.

**Request:**
```json
{
  "person_media_id": "c71a39d8-94f3-42e1-93e1-38294a8bc19d",
  "garment_id": "e4b2d182-36c1-4221-a201-9a99f182c121",
  "options": {
    "preserve_hands": true,
    "seed": 42,
    "guidance_scale": 2.5
  }
}
```

**Response (`202 Accepted`):**
```json
{
  "job_id": "b3f17d84-91ac-4691-889a-0019284cf291",
  "status": "QUEUED",
  "created_at": "2026-10-27T10:15:00Z",
  "estimated_duration_seconds": 6
}
```

### `GET /api/v1/try-on/{job_id}`
Polls job state or returns final try-on composite image.

**Response (`200 OK` - Succeeded):**
```json
{
  "job_id": "b3f17d84-91ac-4691-889a-0019284cf291",
  "status": "SUCCEEDED",
  "progress_percentage": 100,
  "result": {
    "result_id": "49b21840-3942-4309-881b-a481029419cf",
    "rendered_image_url": "https://storage.moderndress.internal/.../render_composite.webp",
    "provider": "development",
    "model_version": "vton-dev-sim-v2",
    "inference_duration_ms": 3840
  },
  "created_at": "2026-10-27T10:15:00Z",
  "completed_at": "2026-10-27T10:15:04Z"
}
```

### `POST /api/v1/try-on/{job_id}/cancel`
Cancels an active or pending try-on execution.

---

## 8. Outfits & Capsule Wardrobes

### `POST /api/v1/outfits`
Creates a validated outfit composition enforcing layer exclusivity.

**Request:**
```json
{
  "name": "Autumn Tailored Silhouette",
  "garment_ids": [
    "e4b2d182-36c1-4221-a201-9a99f182c121",
    "9a1284b1-8271-4829-bb11-471018241bba"
  ],
  "notes": "Pair with minimalist leather tote"
}
```

### `GET /api/v1/outfits`
Lists user's saved outfits and capsules with thumbnail previews.

---

## 9. AI Stylist & Recommendations

### `POST /api/v1/recommendations/stylist`
Submits natural language requirements to the grounded AI stylist.

**Request:**
```json
{
  "prompt": "I need a gallery opening outfit in Berlin this November. Edgy, monochrome, warm.",
  "max_items": 4
}
```

**Response (`200 OK`):**
```json
{
  "stylist_rationale": "For an autumn Berlin gallery opening, we anchor the look with an oversized structured wool blazer layered over an architectural mock neck, paired with wide-leg tailored trousers.",
  "recommended_garments": [
    {
      "id": "e4b2d182-36c1-4221-a201-9a99f182c121",
      "name": "Structured Oversized Wool Blazer",
      "role_in_outfit": "Statement Outerwear",
      "matching_score": 0.94
    }
  ]
}
```

### `POST /api/v1/feedback`
Captures user interaction signals (`like`, `dislike`, `save`, `try_on`, `dismiss`) for the recommendation ranking loop.

---

## 10. Admin Endpoints

- `GET /api/v1/admin/jobs`: List and filter all background worker jobs across tenants.
- `POST /api/v1/admin/garments`: Ingest new garments, generate automatic semantic embeddings, and process transparent cutout assets.
- `GET /api/v1/admin/models`: Inspect status, latency metrics, and availability of connected AI providers.
