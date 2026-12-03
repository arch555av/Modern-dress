"""Personalized styling recommendation and feedback ingestion service."""

import uuid
from typing import Any, Dict, List, Optional
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.garment import Garment
from app.models.profile import UserProfile
from app.models.recommendation import FeedbackEvent, Recommendation, RecommendationType
from app.providers import get_recommendation_provider
from app.schemas.recommendation import FeedbackCreate, FeedbackResponse, RecommendationResponse
from app.utils.errors import NotFoundError


class RecommendationService:
    """Delivers styling recommendations grounded strictly in catalog inventory and calibrated by feedback."""

    def __init__(self, db: AsyncSession):
        self.db = db
        self.provider = get_recommendation_provider()

    async def generate_recommendations(
        self,
        user_id: uuid.UUID,
        recommendation_type: RecommendationType = RecommendationType.GARMENT,
        context: Optional[Dict[str, Any]] = None,
        limit: int = 10,
    ) -> RecommendationResponse:
        """Generate and persist personalized styling recommendations."""
        context = context or {}

        # 1. Fetch user profile
        p_stmt = select(UserProfile).where(UserProfile.user_id == user_id)
        profile = (await self.db.execute(p_stmt)).scalar_one_or_none()
        profile_dict = {
            "preferred_styles": profile.preferred_styles if profile else [],
            "preferred_occasions": profile.preferred_occasions if profile else [],
            "preferred_colors": profile.preferred_colors if profile else [],
            "fit_preference": profile.fit_preference if profile else "regular",
            "budget_range_min": profile.budget_range_min if profile else None,
            "budget_range_max": profile.budget_range_max if profile else None,
        }

        # 2. Fetch feedback history
        fb_stmt = (
            select(FeedbackEvent)
            .where(FeedbackEvent.user_id == user_id)
            .order_by(FeedbackEvent.created_at.desc())
            .limit(50)
        )
        feedback_rows = (await self.db.execute(fb_stmt)).scalars().all()
        feedback_list = [
            {"target_id": str(fb.target_id), "action": fb.action.value, "target_type": fb.target_type.value}
            for fb in feedback_rows
        ]

        # 3. Fetch candidate garments
        g_stmt = select(Garment).where(Garment.is_available.is_(True)).limit(100)
        garment_rows = (await self.db.execute(g_stmt)).scalars().all()
        candidate_garments = [
            {
                "id": str(g.id),
                "sku": g.sku,
                "title": g.title,
                "category": g.category.value,
                "subcategory": g.subcategory,
                "colors": g.colors,
                "material": g.material,
                "price": g.price,
                "fit_type": g.fit_type,
                "style_tags": g.style_tags,
                "occasion_tags": g.occasion_tags,
                "season_tags": g.season_tags,
                "is_featured": g.is_featured,
                "primary_image_url": g.primary_image_url,
            }
            for g in garment_rows
        ]

        # 4. Rank using provider adapter
        ranked_items = await self.provider.rank_garments(
            user_profile=profile_dict,
            garments=candidate_garments,
            feedback_history=feedback_list,
            limit=limit,
        )

        rationale = "Curated based on your style preferences, palette choices, and previous studio interactions."

        # 5. Persist recommendation record
        rec = Recommendation(
            user_id=user_id,
            recommendation_type=recommendation_type,
            context_json=context,
            items=ranked_items,
            rationale=rationale,
            provider_name=self.provider.provider_name,
            model_version=self.provider.model_version,
            was_shown=True,
            was_clicked=False,
            was_saved=False,
        )
        self.db.add(rec)
        await self.db.commit()
        await self.db.refresh(rec)

        return RecommendationResponse.model_validate(rec)

    async def log_feedback(self, payload: FeedbackCreate, user_id: uuid.UUID) -> FeedbackResponse:
        """Record explicit user feedback (like, dislike, save, hide)."""
        event = FeedbackEvent(
            user_id=user_id,
            target_type=payload.target_type,
            target_id=payload.target_id,
            action=payload.action,
            comment=payload.comment,
        )
        self.db.add(event)
        await self.db.commit()
        await self.db.refresh(event)
        return FeedbackResponse.model_validate(event)

    async def get_latest_recommendation(self, user_id: uuid.UUID) -> Optional[RecommendationResponse]:
        """Fetch the most recent recommendation generated for the user."""
        stmt = (
            select(Recommendation)
            .where(Recommendation.user_id == user_id)
            .order_by(Recommendation.created_at.desc())
            .limit(1)
        )
        result = await self.db.execute(stmt)
        rec = result.scalar_one_or_none()
        if not rec:
            return None
        return RecommendationResponse.model_validate(rec)
