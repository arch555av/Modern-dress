"""Rate limiting middleware to prevent request abuse and protect AI endpoints."""

import time
from collections import defaultdict
from typing import Dict, List
from starlette.middleware.base import BaseHTTPMiddleware, RequestResponseEndpoint
from starlette.requests import Request
from starlette.responses import JSONResponse, Response

from app.config import settings
from app.schemas.common import ErrorDetail, ErrorResponse


class RateLimitMiddleware(BaseHTTPMiddleware):
    """In-memory sliding window rate limiter by client IP address."""

    def __init__(self, app, rate_limit_per_minute: int = settings.RATE_LIMIT_PER_MINUTE):
        super().__init__(app)
        self.rate_limit_per_minute = rate_limit_per_minute
        self.window_seconds = 60
        self.requests: Dict[str, List[float]] = defaultdict(list)

    def _get_client_ip(self, request: Request) -> str:
        """Resolve client IP from X-Forwarded-For or client connection."""
        forwarded_for = request.headers.get("X-Forwarded-For")
        if forwarded_for:
            return forwarded_for.split(",")[0].strip()
        if request.client and request.client.host:
            return request.client.host
        return "127.0.0.1"

    async def dispatch(self, request: Request, call_next: RequestResponseEndpoint) -> Response:
        # Exempt health check and docs from strict rate limiting
        path = request.url.path
        if path.endswith("/health") or path.startswith("/docs") or path.startswith("/openapi.json"):
            return await call_next(request)

        client_ip = self._get_client_ip(request)
        current_time = time.time()
        cutoff_time = current_time - self.window_seconds

        # Prune older entries
        recent_requests = [t for t in self.requests[client_ip] if t > cutoff_time]
        self.requests[client_ip] = recent_requests

        if len(recent_requests) >= self.rate_limit_per_minute:
            request_id = getattr(request.state, "request_id", None)
            payload = ErrorResponse(
                error=ErrorDetail(
                    code="RATE_LIMIT_EXCEEDED",
                    message=f"Rate limit exceeded. Maximum {self.rate_limit_per_minute} requests allowed per minute.",
                    details={"limit": self.rate_limit_per_minute, "window_seconds": self.window_seconds},
                ),
                request_id=request_id,
            )
            return JSONResponse(
                status_code=429,
                content=payload.model_dump(),
                headers={"Retry-After": "30", "X-RateLimit-Limit": str(self.rate_limit_per_minute)},
            )

        self.requests[client_ip].append(current_time)
        response = await call_next(request)
        response.headers["X-RateLimit-Limit"] = str(self.rate_limit_per_minute)
        response.headers["X-RateLimit-Remaining"] = str(max(0, self.rate_limit_per_minute - len(recent_requests) - 1))
        return response
