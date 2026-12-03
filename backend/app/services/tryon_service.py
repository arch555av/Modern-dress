"""Virtual Try-On job state machine and pipeline execution service."""

import time
import uuid
from datetime import datetime, timezone
from typing import List, Optional
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.models.garment import Garment
from app.models.media import MediaAsset, MediaAssetType
from app.models.tryon import TryOnJob, TryOnMode, TryOnResult, TryOnStatus
from app.providers import get_vton_provider
from app.schemas.tryon import JobStatusResponse, TryOnJobCreate, TryOnJobResponse, TryOnResultResponse
from app.services.garment_service import GarmentService
from app.services.media_service import MediaService
from app.utils.errors import ForbiddenError, JobStateError, NotFoundError

# Permitted state machine transitions
VALID_TRANSITIONS = {
    TryOnStatus.CREATED: {TryOnStatus.QUEUED, TryOnStatus.PROCESSING, TryOnStatus.CANCELLED},
    TryOnStatus.QUEUED: {TryOnStatus.PREPROCESSING, TryOnStatus.PROCESSING, TryOnStatus.CANCELLED},
    TryOnStatus.PREPROCESSING: {TryOnStatus.PROCESSING, TryOnStatus.FAILED, TryOnStatus.CANCELLED},
    TryOnStatus.PROCESSING: {TryOnStatus.POSTPROCESSING, TryOnStatus.SUCCEEDED, TryOnStatus.FAILED, TryOnStatus.CANCELLED},
    TryOnStatus.POSTPROCESSING: {TryOnStatus.SUCCEEDED, TryOnStatus.FAILED},
    TryOnStatus.SUCCEEDED: set(),
    TryOnStatus.FAILED: {TryOnStatus.QUEUED},  # Allowed for retry
    TryOnStatus.CANCELLED: set(),
}


class TryOnService:
    """Virtual try-on job lifecycle, state transition validator, and executor."""

    def __init__(self, db: AsyncSession):
        self.db = db
        self.media_service = MediaService(db)
        self.garment_service = GarmentService(db)
        self.provider = get_vton_provider()

    def transition_state(self, job: TryOnJob, next_status: TryOnStatus, error_message: Optional[str] = None) -> None:
        """Validate and apply a state transition on a TryOnJob."""
        current_status = job.status
        allowed = VALID_TRANSITIONS.get(current_status, set())
        if next_status not in allowed:
            raise JobStateError(
                message=f"Cannot transition try-on job from {current_status.value} to {next_status.value}",
                code="ILLEGAL_STATE_TRANSITION",
                details={"current_state": current_status.value, "target_state": next_status.value},
            )

        job.status = next_status
        now = datetime.now(timezone.utc)

        if next_status == TryOnStatus.QUEUED and not job.queued_at:
            job.queued_at = now
        elif next_status == TryOnStatus.PROCESSING and not job.started_at:
            job.started_at = now
        elif next_status in (TryOnStatus.SUCCEEDED, TryOnStatus.FAILED, TryOnStatus.CANCELLED):
            job.completed_at = now
            if job.started_at:
                job.processing_duration_ms = int((now - job.started_at).total_seconds() * 1000)

        if error_message:
            job.error_message = error_message

    async def create_job(
        self,
        payload: TryOnJobCreate,
        user_id: uuid.UUID,
        request_id: Optional[str] = None,
    ) -> TryOnJobResponse:
        """Initiate a virtual try-on task and persist initial state."""
        # 1. Verify person media ownership
        person_media = await self.media_service.get_media_asset(payload.person_media_id)
        if person_media.user_id != user_id:
            raise ForbiddenError(message="Not authorized to use this person photo", code="UNAUTHORIZED_MEDIA_ACCESS")

        # 2. Verify garment existence
        garment = await self.garment_service.get_garment_by_id(payload.garment_id)
        if not garment.is_available:
            raise NotFoundError(message="Selected garment is not available for try-on", code="GARMENT_UNAVAILABLE")

        # 3. Create Job
        job = TryOnJob(
            user_id=user_id,
            person_media_id=person_media.id,
            garment_id=garment.id,
            mode=payload.mode,
            status=TryOnStatus.CREATED,
            priority=1,
            provider_name=self.provider.provider_name,
            model_version=self.provider.model_version,
            config_json=payload.config,
            request_id=request_id,
        )
        self.db.add(job)
        await self.db.flush()

        # Enqueue job
        self.transition_state(job, TryOnStatus.QUEUED)
        await self.db.commit()
        await self.db.refresh(job)

        return await self.get_job_response(job.id, user_id)

    async def get_job(self, job_id: uuid.UUID) -> TryOnJob:
        """Fetch TryOnJob with all relationships eager-loaded."""
        stmt = (
            select(TryOnJob)
            .options(
                selectinload(TryOnJob.person_media),
                selectinload(TryOnJob.garment),
                selectinload(TryOnJob.result).selectinload(TryOnResult.result_media),
            )
            .where(TryOnJob.id == job_id)
        )
        result = await self.db.execute(stmt)
        job = result.scalar_one_or_none()
        if not job:
            raise NotFoundError(message="Try-on job not found", code="JOB_NOT_FOUND")
        return job

    async def get_job_response(self, job_id: uuid.UUID, user_id: uuid.UUID) -> TryOnJobResponse:
        """Retrieve full job details verifying ownership."""
        job = await self.get_job(job_id)
        if job.user_id != user_id:
            raise ForbiddenError(message="Not authorized to inspect this job", code="FORBIDDEN")

        resp = TryOnJobResponse.model_validate(job)
        if resp.person_media:
            resp.person_media.url = self.media_service.generate_signed_url(job.person_media)
        if resp.result and resp.result.result_media:
            resp.result.result_media.url = self.media_service.generate_signed_url(job.result.result_media)
        return resp

    async def get_job_status(self, job_id: uuid.UUID, user_id: uuid.UUID) -> JobStatusResponse:
        """Lightweight status check for rapid polling."""
        job = await self.get_job(job_id)
        if job.user_id != user_id:
            raise ForbiddenError(message="Not authorized to inspect this job", code="FORBIDDEN")

        result_url = None
        if job.result and job.result.result_media:
            result_url = self.media_service.generate_signed_url(job.result.result_media)

        return JobStatusResponse(
            id=job.id,
            status=job.status,
            error_message=job.error_message,
            processing_duration_ms=job.processing_duration_ms,
            completed_at=job.completed_at,
            result_url=result_url,
        )

    async def list_user_jobs(self, user_id: uuid.UUID, limit: int = 20, offset: int = 0) -> List[TryOnJobResponse]:
        """List user's try-on generation history."""
        stmt = (
            select(TryOnJob)
            .options(
                selectinload(TryOnJob.person_media),
                selectinload(TryOnJob.garment),
                selectinload(TryOnJob.result).selectinload(TryOnResult.result_media),
            )
            .where(TryOnJob.user_id == user_id)
            .order_by(TryOnJob.created_at.desc())
            .offset(offset)
            .limit(limit)
        )
        result = await self.db.execute(stmt)
        jobs = result.scalars().all()
        responses = []
        for j in jobs:
            resp = TryOnJobResponse.model_validate(j)
            if resp.person_media:
                resp.person_media.url = self.media_service.generate_signed_url(j.person_media)
            if resp.result and resp.result.result_media:
                resp.result.result_media.url = self.media_service.generate_signed_url(j.result.result_media)
            responses.append(resp)
        return responses

    async def cancel_job(self, job_id: uuid.UUID, user_id: uuid.UUID) -> TryOnJobResponse:
        """Cancel an in-flight or queued try-on job."""
        job = await self.get_job(job_id)
        if job.user_id != user_id:
            raise ForbiddenError(message="Not authorized to cancel this job", code="FORBIDDEN")

        self.transition_state(job, TryOnStatus.CANCELLED, error_message="Cancelled by user")
        await self.db.commit()
        await self.db.refresh(job)
        return await self.get_job_response(job_id, user_id)

    async def process_job(self, job_id: uuid.UUID) -> None:
        """Execute the try-on pipeline for a job."""
        job = await self.get_job(job_id)
        if job.status in (TryOnStatus.SUCCEEDED, TryOnStatus.CANCELLED):
            return

        self.transition_state(job, TryOnStatus.PROCESSING)
        await self.db.commit()

        start_time = time.perf_counter()
        try:
            # 1. Read person image
            person_path = self.media_service.get_absolute_file_path(job.person_media)
            with open(person_path, "rb") as f:
                person_bytes = f.read()

            # 2. Garment metadata
            garment_meta = {
                "title": job.garment.title,
                "category": job.garment.category.value,
                "sku": job.garment.sku,
            }

            # 3. Call AI provider
            output_bytes, provider_metadata, quality_score = await self.provider.generate_tryon(
                person_image_bytes=person_bytes,
                garment_image_bytes=None,
                garment_metadata=garment_meta,
                config=job.config_json,
            )

            # 4. Save generated output media asset
            result_asset_resp = await self.media_service.save_uploaded_file(
                content=output_bytes,
                original_filename=f"tryon_{job.id}.jpg",
                declared_content_type="image/jpeg",
                user_id=job.user_id,
                asset_type=MediaAssetType.GENERATED,
            )

            # 5. Persist TryOnResult
            result = TryOnResult(
                job_id=job.id,
                result_media_id=result_asset_resp.id,
                quality_score=quality_score,
                provider_metadata=provider_metadata,
            )
            self.db.add(result)

            # 6. Mark job succeeded
            self.transition_state(job, TryOnStatus.SUCCEEDED)
            await self.db.commit()

        except Exception as exc:
            job.retry_count += 1
            err_msg = f"Inference execution failed: {str(exc)}"
            self.transition_state(job, TryOnStatus.FAILED, error_message=err_msg)
            await self.db.commit()
            raise
