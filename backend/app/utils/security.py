"""Security, cryptographic hashing, and JWT token management."""

from datetime import datetime, timedelta, timezone
from typing import Any, Dict, Optional
import hmac
import hashlib
from jose import JWTError, jwt
from passlib.context import CryptContext

from app.config import settings
from app.utils.errors import UnauthorizedError

# Passlib CryptContext with bcrypt
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")


def verify_password(plain_password: str, hashed_password: str) -> bool:
    """Verify plain password against hashed password."""
    return pwd_context.verify(plain_password, hashed_password)


def get_password_hash(password: str) -> str:
    """Generate bcrypt hash for password."""
    return pwd_context.hash(password)


def create_access_token(
    subject: str,
    is_admin: bool = False,
    expires_delta: Optional[timedelta] = None,
) -> str:
    """Encode JWT access token with user ID and admin flag."""
    if expires_delta:
        expire = datetime.now(timezone.utc) + expires_delta
    else:
        expire = datetime.now(timezone.utc) + timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)
    
    to_encode: Dict[str, Any] = {
        "sub": subject,
        "is_admin": is_admin,
        "exp": expire,
        "iat": datetime.now(timezone.utc),
    }
    encoded_jwt = jwt.encode(to_encode, settings.SECRET_KEY, algorithm=settings.ALGORITHM)
    return encoded_jwt


def decode_access_token(token: str) -> Dict[str, Any]:
    """Decode and validate a JWT access token."""
    try:
        payload = jwt.decode(token, settings.SECRET_KEY, algorithms=[settings.ALGORITHM])
        return payload
    except JWTError as exc:
        raise UnauthorizedError(message="Invalid or expired authentication token", code="TOKEN_INVALID") from exc


def generate_signed_media_token(media_id: str, expires_in_seconds: int = 3600) -> str:
    """Generate an HMAC signature token for private media URL access."""
    expire_timestamp = int(datetime.now(timezone.utc).timestamp()) + expires_in_seconds
    message = f"{media_id}:{expire_timestamp}".encode("utf-8")
    signature = hmac.new(settings.SECRET_KEY.encode("utf-8"), message, hashlib.sha256).hexdigest()
    return f"{expire_timestamp}.{signature}"


def verify_signed_media_token(media_id: str, token: str) -> bool:
    """Verify signature and expiry of a media access token."""
    try:
        parts = token.split(".")
        if len(parts) != 2:
            return False
        expire_str, signature = parts
        expire_timestamp = int(expire_str)
        
        # Check expiry
        now_ts = int(datetime.now(timezone.utc).timestamp())
        if now_ts > expire_timestamp:
            return False
            
        message = f"{media_id}:{expire_timestamp}".encode("utf-8")
        expected_sig = hmac.new(settings.SECRET_KEY.encode("utf-8"), message, hashlib.sha256).hexdigest()
        return hmac.compare_digest(signature, expected_sig)
    except Exception:
        return False
