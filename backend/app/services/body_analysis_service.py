"""Body analysis computer vision execution and validation service."""

import uuid
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.body_analysis import AnalysisStatus, BodyAnalysis
from app.models.media import MediaAsset
from app.providers import get_body_analysis_provider
from app.schemas.body_analysis import BodyAnalysisCreate, BodyAnalysisResponse
from app.services.media_service import MediaService
from app.utils.errors import ForbiddenError, NotFoundError


class BodyAnalysisService:
    """Orchestrates body landmark extraction, segmentation, and proportion checking."""

    def __init__(self, db: AsyncSession):
        self.db = db
        self.media_service = MediaService(db)
        self.provider = get_body_analysis_provider()

    async def create_and_run_analysis(
        self,
        payload: BodyAnalysisCreate,
        user_id: uuid.UUID,
    ) -> BodyAnalysisResponse:
        """Trigger and execute body analysis on a user's uploaded photo."""
        # 1. Verify media asset ownership and existence
        asset = await self.media_service.get_media_asset(payload.media_asset_id)
        if asset.user_id != user_id:
            raise ForbiddenError(message="Not authorized to analyze this media asset", code="UNAUTHORIZED_MEDIA_ACCESS")

        # 2. Create pending database entry
        analysis = BodyAnalysis(
            user_id=user_id,
            media_asset_id=asset.id,
            analysis_type=payload.analysis_type,
            status=AnalysisStatus.PROCESSING,
            image_suitability_score=1.0,
            suitability_issues=[],
            provider_name=self.provider.provider_name,
            model_version=self.provider.model_version,
        )
        self.db.add(analysis)
        await self.db.flush()

        # 3. Read image bytes and execute provider
        try:
            file_path = self.media_service.get_absolute_file_path(asset)
            with open(file_path, "rb") as f:
                image_bytes = f.read()

            result_dict = await self.provider.analyze_body(
                image_bytes=image_bytes,
                analysis_type=payload.analysis_type.value,
            )

            # 4. Save results to analysis record
            analysis.pose_landmarks = result_dict.get("pose_landmarks")
            analysis.segmentation_mask_key = result_dict.get("segmentation_mask_key")
            analysis.body_measurements = result_dict.get("body_measurements")
            analysis.image_suitability_score = result_dict.get("image_suitability_score", 1.0)
            analysis.suitability_issues = result_dict.get("suitability_issues", [])
            analysis.processing_duration_ms = result_dict.get("processing_duration_ms")
            analysis.status = AnalysisStatus.COMPLETED

        except Exception as exc:
            analysis.status = AnalysisStatus.FAILED
            analysis.suitability_issues = [f"Analysis processing error: {str(exc)}"]
            await self.db.commit()
            raise

        await self.db.commit()
        await self.db.refresh(analysis)
        return BodyAnalysisResponse.model_validate(analysis)

    async def get_analysis_by_id(self, analysis_id: uuid.UUID, user_id: uuid.UUID) -> BodyAnalysisResponse:
        """Fetch body analysis outcome by ID."""
        stmt = select(BodyAnalysis).where(BodyAnalysis.id == analysis_id)
        result = await self.db.execute(stmt)
        analysis = result.scalar_one_or_none()
        if not analysis:
            raise NotFoundError(message="Body analysis not found", code="ANALYSIS_NOT_FOUND")
        if analysis.user_id != user_id:
            raise ForbiddenError(message="Not authorized to access this analysis", code="FORBIDDEN")
        return BodyAnalysisResponse.model_validate(analysis)
