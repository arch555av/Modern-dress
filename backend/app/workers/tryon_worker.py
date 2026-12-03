"""Background worker processing virtual try-on jobs."""

import asyncio
import structlog
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import async_session_factory
from app.models.tryon import TryOnJob, TryOnStatus
from app.services.tryon_service import TryOnService

logger = structlog.get_logger("modern_dress.worker.tryon")


class TryOnWorker:
    """Asynchronous background worker polling and fulfilling queued virtual try-on tasks."""

    def __init__(self, poll_interval: float = 2.0):
        self.poll_interval = poll_interval
        self._running = False

    async def run(self) -> None:
        """Main worker execution loop."""
        self._running = True
        logger.info("tryon_worker_started", interval=self.poll_interval)

        while self._running:
            try:
                await self.process_next_job()
            except Exception as exc:
                logger.error("tryon_worker_loop_error", error=str(exc))

            await asyncio.sleep(self.poll_interval)

    def stop(self) -> None:
        """Signal worker to stop gracefully."""
        self._running = False
        logger.info("tryon_worker_stopped")

    async def process_next_job(self) -> bool:
        """Fetch and execute the oldest pending queued try-on job."""
        async with async_session_factory() as session:
            # Select oldest queued job with row locking
            stmt = (
                select(TryOnJob.id)
                .where(TryOnJob.status == TryOnStatus.QUEUED)
                .order_by(TryOnJob.priority.desc(), TryOnJob.queued_at.asc())
                .limit(1)
            )
            result = await session.execute(stmt)
            job_id = result.scalar_one_or_none()

            if not job_id:
                return False

            logger.info("processing_tryon_job", job_id=str(job_id))
            tryon_service = TryOnService(session)

            try:
                await tryon_service.process_job(job_id)
                logger.info("tryon_job_completed", job_id=str(job_id))
                return True
            except Exception as exc:
                logger.error("tryon_job_failed", job_id=str(job_id), error=str(exc))
                return False
