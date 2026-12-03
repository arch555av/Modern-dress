"""Worker manager and lifecycle scheduler."""

import asyncio
from typing import List, Optional
import structlog

from app.workers.body_analysis_worker import BodyAnalysisWorker
from app.workers.tryon_worker import TryOnWorker

logger = structlog.get_logger("modern_dress.scheduler")


class WorkerScheduler:
    """Manages background async worker tasks inside the application runtime."""

    def __init__(self):
        self.tryon_worker = TryOnWorker(poll_interval=1.5)
        self.body_analysis_worker = BodyAnalysisWorker(poll_interval=2.5)
        self._tasks: List[asyncio.Task] = []

    def start(self) -> None:
        """Launch worker loops in background asyncio tasks."""
        logger.info("starting_worker_scheduler")
        self._tasks.append(asyncio.create_task(self.tryon_worker.run()))
        self._tasks.append(asyncio.create_task(self.body_analysis_worker.run()))

    async def stop(self) -> None:
        """Stop all workers cleanly."""
        logger.info("stopping_worker_scheduler")
        self.tryon_worker.stop()
        self.body_analysis_worker.stop()
        for task in self._tasks:
            task.cancel()
        await asyncio.gather(*self._tasks, return_exceptions=True)
        self._tasks.clear()


scheduler = WorkerScheduler()
