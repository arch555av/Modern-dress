"""Analytics, audit logging, and studio metrics service."""

import uuid
from typing import Any, Dict, Optional
from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.audit import AuditLog
from app.models.garment import Garment
from app.models.outfit import Outfit
from app.models.tryon import TryOnJob, TryOnStatus
from app.models.user import User


class AnalyticsService:
    """Provides non-sensitive telemetry aggregation, audit trail logging, and admin studio stats."""

    def __init__(self, db: AsyncSession):
        self.db = db

    async def log_audit_event(
        self,
        action: str,
        resource_type: str,
        resource_id: Optional[str] = None,
        user_id: Optional[uuid.UUID] = None,
        details: Optional[Dict[str, Any]] = None,
        ip_address: Optional[str] = None,
        request_id: Optional[str] = None,
    ) -> None:
        """Record an immutable audit entry."""
        log = AuditLog(
            user_id=user_id,
            action=action,
            resource_type=resource_type,
            resource_id=resource_id,
            details=details,
            ip_address=ip_address,
            request_id=request_id,
        )
        self.db.add(log)
        await self.db.commit()

    async def get_studio_stats(self) -> Dict[str, Any]:
        """Aggregate high-level fashion studio operations metrics."""
        total_users = (await self.db.execute(select(func.count(User.id)))).scalar() or 0
        total_garments = (await self.db.execute(select(func.count(Garment.id)))).scalar() or 0
        total_outfits = (await self.db.execute(select(func.count(Outfit.id)))).scalar() or 0
        total_jobs = (await self.db.execute(select(func.count(TryOnJob.id)))).scalar() or 0
        succeeded_jobs = (
            await self.db.execute(select(func.count(TryOnJob.id)).where(TryOnJob.status == TryOnStatus.SUCCEEDED))
        ).scalar() or 0
        failed_jobs = (
            await self.db.execute(select(func.count(TryOnJob.id)).where(TryOnJob.status == TryOnStatus.FAILED))
        ).scalar() or 0

        avg_duration = (
            await self.db.execute(
                select(func.avg(TryOnJob.processing_duration_ms)).where(TryOnJob.status == TryOnStatus.SUCCEEDED)
            )
        ).scalar() or 0

        success_rate = round((succeeded_jobs / total_jobs * 100), 1) if total_jobs > 0 else 100.0

        return {
            "total_users": total_users,
            "total_garments": total_garments,
            "total_outfits": total_outfits,
            "tryon_metrics": {
                "total_jobs": total_jobs,
                "succeeded_jobs": succeeded_jobs,
                "failed_jobs": failed_jobs,
                "success_rate_percent": success_rate,
                "avg_duration_ms": round(float(avg_duration), 2) if avg_duration else None,
            },
        }
