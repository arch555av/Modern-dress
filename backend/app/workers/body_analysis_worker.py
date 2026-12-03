"""Background worker processing pending body analysis tasks."""

import asyncio
import structlog
from sqlalchemy import select

from app.database import async_session_factory
from app.models.body_analysis import AnalysisStatus, BodyAnalysis
from app.services.body_analysis_service import BodyAnalysisService

logger = structlog.get_logger("modern_dress.worker.body_analysis")


class BodyAnalysisWorker:
    """Asynchronous worker for pending body analysis tasks."""

    def __init__(self, poll_interval: float = 3.0):
        self.poll_interval = poll_interval
        self._running = False

    async def run(self) -> None:
        """Main worker execution loop."""
        self._running = True
        logger.info("body_analysis_worker_started")

        while self._running:
            try:
                await self.process_next_job()
            except Exception as exc:
                logger.error("body_analysis_worker_error", error=str(exc))

            await asyncio.sleep(self.poll_interval)

    def stop(self) -> None:
        """Signal worker to stop gracefully."""
        self._running = False
        logger.info("body_analysis_worker_stopped")

    async def process_next_job(self) -> bool:
        """Check for pending body analysis requests."""
        async with async_session_factory() as session:
            stmt = (
                select(BodyAnalysis)
                .where(BodyAnalysis.status == AnalysisStatus.PENDING)
                .order_by(BodyAnalysis.created_at.asc())
                .limit(1)
            )
            result = await session.execute(stmt)
            analysis = result.scalar_one_or_none()

            if not analysis:
                return False

            analysis.status = AnalysisStatus.PROCESSING
            await session.commit()

            service = BodyAnalysisService(session)
            try:
                asset = await service.media_service.get_media_asset(analysis.media_asset_id)
                file_path = service.media_service.get_absolute_file_path(asset)
                with open(file_path, "rb") as f:
                    image_bytes = f.read()

                res = await service.provider.analyze_body(image_bytes, analysis.analysis_type.value)
                analysis.pose_landmarks = res.get("pose_landmarks")
                analysis.segmentation_mask_key = res.get("segmentation_mask_key")
                analysis.body_measurements = res.get("body_measurements")
                analysis.image_suitability_score = res.get("image_suitability_score", 1.0)
                analysis.suitability_issues = res.get("suitability_issues", [])
                analysis.processing_duration_ms = res.get("processing_duration_ms")
                analysis.status = AnalysisStatus.COMPLETED
                await session.commit()
                return True
            except Exception as exc:
                analysis.status = AnalysisStatus.FAILED
                analysis.suitability_issues = [str(exc)]
                await session.commit()
                return False
