"""Application error hierarchy and HTTP exception mappers."""

from typing import Any, Optional
from fastapi import HTTPException, status
from fastapi.responses import JSONResponse
from app.schemas.common import ErrorDetail, ErrorResponse


class AppException(Exception):
    """Base application exception with status code, machine-readable error code, and message."""
    def __init__(
        self,
        message: str,
        code: str = "INTERNAL_SERVER_ERROR",
        status_code: int = status.HTTP_500_INTERNAL_SERVER_ERROR,
        details: Optional[Any] = None,
    ):
        super().__init__(message)
        self.message = message
        self.code = code
        self.status_code = status_code
        self.details = details


class NotFoundError(AppException):
    def __init__(self, message: str = "Resource not found", code: str = "RESOURCE_NOT_FOUND", details: Optional[Any] = None):
        super().__init__(message=message, code=code, status_code=status.HTTP_404_NOT_FOUND, details=details)


class UnauthorizedError(AppException):
    def __init__(self, message: str = "Could not validate credentials", code: str = "UNAUTHORIZED", details: Optional[Any] = None):
        super().__init__(message=message, code=code, status_code=status.HTTP_401_UNAUTHORIZED, details=details)


class ForbiddenError(AppException):
    def __init__(self, message: str = "Access forbidden", code: str = "FORBIDDEN", details: Optional[Any] = None):
        super().__init__(message=message, code=code, status_code=status.HTTP_403_FORBIDDEN, details=details)


class ConflictError(AppException):
    def __init__(self, message: str = "Resource already exists", code: str = "CONFLICT", details: Optional[Any] = None):
        super().__init__(message=message, code=code, status_code=status.HTTP_409_CONFLICT, details=details)


class ValidationError(AppException):
    def __init__(self, message: str = "Invalid input data", code: str = "VALIDATION_FAILED", details: Optional[Any] = None):
        status_code = getattr(status, "HTTP_422_UNPROCESSABLE_CONTENT", 422)
        super().__init__(message=message, code=code, status_code=status_code, details=details)


class BadMediaError(AppException):
    def __init__(self, message: str = "Invalid or corrupted media file", code: str = "BAD_MEDIA", details: Optional[Any] = None):
        super().__init__(message=message, code=code, status_code=status.HTTP_400_BAD_REQUEST, details=details)


class JobStateError(AppException):
    def __init__(self, message: str = "Invalid job state transition", code: str = "INVALID_STATE_TRANSITION", details: Optional[Any] = None):
        super().__init__(message=message, code=code, status_code=status.HTTP_409_CONFLICT, details=details)


class RateLimitExceededError(AppException):
    def __init__(self, message: str = "Rate limit exceeded. Please slow down.", code: str = "RATE_LIMIT_EXCEEDED", details: Optional[Any] = None):
        super().__init__(message=message, code=code, status_code=status.HTTP_429_TOO_MANY_REQUESTS, details=details)


def format_error_response(exc: AppException, request_id: Optional[str] = None) -> JSONResponse:
    """Format an AppException into a standardized JSON response."""
    payload = ErrorResponse(
        error=ErrorDetail(
            code=exc.code,
            message=exc.message,
            details=exc.details,
        ),
        request_id=request_id,
    )
    return JSONResponse(status_code=exc.status_code, content=payload.model_dump())
