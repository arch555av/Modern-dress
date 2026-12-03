"""Development Recommendation Engine Adapter.

Content-based and explicit preference scoring engine with user feedback weighting.
"""

from typing import Any, Dict, List, Set
from app.providers.base import RecommendationProvider


class DevRecommendationProvider(RecommendationProvider):
    """Development recommendation engine grounded in catalog attributes and preference vectors."""

    @property
    def provider_name(self) -> str:
        return "development"

    @property
    def model_version(self) -> str:
        return "content-rules-v1.2.0"

    async def rank_garments(
        self,
        user_profile: Dict[str, Any],
        garments: List[Dict[str, Any]],
        feedback_history: List[Dict[str, Any]],
        limit: int = 10,
    ) -> List[Dict[str, Any]]:
        # Extract explicit preferences
        pref_styles: Set[str] = {s.lower() for s in user_profile.get("preferred_styles", [])}
        pref_occasions: Set[str] = {o.lower() for o in user_profile.get("preferred_occasions", [])}
        pref_colors: Set[str] = {c.lower() for c in user_profile.get("preferred_colors", [])}
        fit_pref = user_profile.get("fit_preference", "").lower()
        budget_min = user_profile.get("budget_range_min")
        budget_max = user_profile.get("budget_range_max")

        # Process feedback signals
        disliked_ids: Set[str] = set()
        liked_categories: Set[str] = set()

        for event in feedback_history:
            target_id = str(event.get("target_id", ""))
            action = event.get("action", "")
            if action in ("HIDE", "DISLIKE"):
                disliked_ids.add(target_id)
            elif action in ("LIKE", "SAVE", "TRY_ON"):
                liked_categories.add(event.get("target_category", "").upper())

        scored_items = []

        for g in garments:
            g_id = str(g.get("id", ""))
            if g_id in disliked_ids:
                continue

            base_score = 0.50
            match_reasons: List[str] = []

            # Style tag matches
            g_styles = {s.lower() for s in g.get("style_tags", [])}
            common_styles = pref_styles.intersection(g_styles)
            if common_styles:
                base_score += 0.20 * min(len(common_styles), 2)
                match_reasons.append(f"Aligns with your {', '.join(common_styles)} aesthetic")

            # Occasion matches
            g_occasions = {o.lower() for o in g.get("occasion_tags", [])}
            common_occasions = pref_occasions.intersection(g_occasions)
            if common_occasions:
                base_score += 0.15 * min(len(common_occasions), 2)
                match_reasons.append(f"Versatile for {', '.join(common_occasions)}")

            # Color matches
            g_colors = {c.lower() for c in g.get("colors", [])}
            common_colors = pref_colors.intersection(g_colors)
            if common_colors:
                base_score += 0.15
                match_reasons.append(f"Curated in your favored {', '.join(common_colors)} palette")

            # Fit type compatibility
            g_fit = (g.get("fit_type") or "").lower()
            if fit_pref and g_fit == fit_pref:
                base_score += 0.10
                match_reasons.append(f"Cut in your preferred {fit_pref} fit")

            # Budget range check
            price = g.get("price", 0.0)
            if budget_min is not None and budget_max is not None:
                if budget_min <= price <= budget_max:
                    base_score += 0.10
                    match_reasons.append("Within your target price comfort zone")
            elif budget_max is not None and price <= budget_max:
                base_score += 0.08

            # Category affinity boost from past likes
            if g.get("category", "").upper() in liked_categories:
                base_score += 0.10
                match_reasons.append("Complements items you previously saved")

            # Featured garment slight merchandising boost
            if g.get("is_featured"):
                base_score += 0.05

            if not match_reasons:
                match_reasons.append("Curated staple piece for seasonal capsule wardrobe")

            final_score = round(min(0.99, max(0.10, base_score)), 2)
            scored_items.append({
                "garment_id": g_id,
                "score": final_score,
                "match_reasons": match_reasons[:3],
                "garment": g,
            })

        # Sort descending by score
        scored_items.sort(key=lambda x: x["score"], reverse=True)
        return scored_items[:limit]
