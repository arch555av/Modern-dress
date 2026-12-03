"""Common Pydantic v2 schemas across the application."""

from typing import Any, Generic, List, Optional, TypeVar
from pydantic import BaseModel, Field

T = TypeVar("T")


class ErrorDetail(BaseModel):
    """Detailed error object conforming to API specification."""
    code: str = Field(..., description="Machine-readable error code")
    message: str = Field(..., description="Human-readable explanation")
    details: Optional[Any] = Field(None, description="Additional context or validation errors")


class ErrorResponse(BaseModel):
    """Standardized API error response format."""
    error: ErrorDetail
    request_id: Optional[str] = Field(None, description="Tracking request ID")


class PaginatedResponse(BaseModel, Generic[T]):
    """Standardized paginated list envelope."""
    items: List[T] = Field(..., description="Page items")
    total: int = Field(..., description="Total count matching filter")
    page: int = Field(..., description="Current 1-indexed page")
    size: int = Field(..., description="Requested page size")
    pages: int = Field(..., description="Total available pages")


class HealthResponse(BaseModel):
    """Health check diagnostic response."""
    status: str = Field(default="ok", description="Overall health state")
    environment: str = Field(..., description="Runtime environment")
    version: str = Field(..., description="API version")
    database: str = Field(..., description="Database connection health")
    storage: str = Field(..., description="Storage subsystem health")


class RequestIdHeader(BaseModel):
    """Request ID header metadata."""
    request_id: str
