"""Pagination calculation and response helper utilities."""

import math
from typing import List, TypeVar
from app.schemas.common import PaginatedResponse

T = TypeVar("T")


def paginate(items: List[T], total: int, page: int, size: int) -> PaginatedResponse[T]:
    """Construct a PaginatedResponse with computed page count."""
    pages = math.ceil(total / size) if size > 0 else 0
    return PaginatedResponse(
        items=items,
        total=total,
        page=page,
        size=size,
        pages=pages,
    )
