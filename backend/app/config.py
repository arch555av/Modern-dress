"""Application configuration and settings management."""

import json
from pathlib import Path
from typing import List, Union
from pydantic import Field, field_validator
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    """Modern Dress 2.0 application settings loaded from environment or .env file."""

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        case_sensitive=False,
        extra="ignore"
    )

    # Core Environment
    ENVIRONMENT: str = Field(default="development", description="Runtime environment: development, staging, production")
    LOG_LEVEL: str = Field(default="INFO", description="Logging level")
    API_V1_PREFIX: str = Field(default="/api/v1", description="Prefix for API v1 routes")
    PROJECT_NAME: str = Field(default="Modern Dress 2.0", description="API project name")

    # Security & Authentication
    SECRET_KEY: str = Field(
        default="modern-dress-super-secret-key-change-in-production-min-32-chars",
        description="JWT cryptographic signing secret key"
    )
    ALGORITHM: str = Field(default="HS256", description="JWT signing algorithm")
    ACCESS_TOKEN_EXPIRE_MINUTES: int = Field(default=10080, description="Access token expiration in minutes (default 7 days)")

    # Database
    DATABASE_URL: str = Field(
        default="sqlite+aiosqlite:///./modern_dress.db",
        description="Async database connection string"
    )
    SYNC_DATABASE_URL: str = Field(
        default="sqlite:///./modern_dress.db",
        description="Synchronous database connection string for Alembic migrations"
    )
    DB_ECHO: bool = Field(default=False, description="SQLAlchemy query echo")

    # Cache & Queues
    REDIS_URL: str = Field(default="redis://localhost:6379/0", description="Redis connection URI")

    # Storage & Uploads
    MEDIA_STORAGE_PATH: str = Field(default="./storage", description="Base directory for local object storage")
    MAX_UPLOAD_SIZE_MB: int = Field(default=15, description="Maximum permitted upload size in megabytes")
    SIGNED_URL_EXPIRY_SECONDS: int = Field(default=3600, description="Expiration time for signed media URLs")

    # CORS
    ALLOWED_ORIGINS: Union[List[str], str] = Field(
        default=["http://localhost:5173", "http://localhost:3000", "http://127.0.0.1:5173"],
        description="Allowed CORS origins"
    )

    # Rate Limiting
    RATE_LIMIT_PER_MINUTE: int = Field(default=120, description="Max allowed requests per minute per IP")

    # AI Provider Adapters
    VTON_PROVIDER: str = Field(default="development", description="Virtual try-on provider adapter")
    BODY_ANALYSIS_PROVIDER: str = Field(default="development", description="Body analysis provider adapter")
    RECOMMENDATION_PROVIDER: str = Field(default="development", description="Recommendation provider adapter")
    VTON_TIMEOUT_SECONDS: int = Field(default=120, description="Timeout for VTON processing")

    # Seed Admin Credentials
    ADMIN_EMAIL: str = Field(default="admin@moderndress.ai", description="Default seed admin email")
    ADMIN_PASSWORD: str = Field(default="ModernDress2026!", description="Default seed admin password")
    ADMIN_NAME: str = Field(default="Studio Admin", description="Default seed admin name")

    @field_validator("ALLOWED_ORIGINS", mode="before")
    @classmethod
    def assemble_cors_origins(cls, v: Union[str, List[str]]) -> List[str]:
        if isinstance(v, str):
            if v.startswith("[") and v.endswith("]"):
                try:
                    return json.loads(v)
                except Exception:
                    pass
            return [i.strip() for i in v.split(",") if i.strip()]
        elif isinstance(v, (list, tuple)):
            return list(v)
        return ["http://localhost:5173"]

    @property
    def media_storage_dir(self) -> Path:
        """Resolve storage path to an absolute Path object."""
        path = Path(self.MEDIA_STORAGE_PATH)
        if not path.is_absolute():
            path = Path(__file__).resolve().parent.parent / path
        path.mkdir(parents=True, exist_ok=True)
        return path


settings = Settings()
