"""Standalone worker process entrypoint."""
import asyncio
import signal
import sys
import structlog
from app.workers.scheduler import scheduler

logger = structlog.get_logger("modern_dress.worker_process")


async def main():
    logger.info("starting_standalone_worker_service")
    scheduler.start()

    stop_event = asyncio.Event()

    # Handle termination signals safely across platforms
    if sys.platform != "win32":
        loop = asyncio.get_running_loop()
        for sig in (signal.SIGINT, signal.SIGTERM):
            try:
                loop.add_signal_handler(sig, stop_event.set)
            except (NotImplementedError, AttributeError):
                pass

    try:
        # Keep running until cancelled or stopped
        while not stop_event.is_set():
            await asyncio.sleep(1)
    except (asyncio.CancelledError, KeyboardInterrupt):
        pass
    finally:
        logger.info("shutting_down_standalone_worker_service")
        await scheduler.stop()


if __name__ == "__main__":
    try:
        asyncio.run(main())
    except KeyboardInterrupt:
        sys.exit(0)
