# /backend/app/core/security.py
from __future__ import annotations

from datetime import datetime, timedelta, timezone
from typing import Any

from jose import JWTError, jwt
from passlib.context import CryptContext

from app.core.config import settings

import base64
import hashlib

from cryptography.fernet import Fernet, InvalidToken



# Fernet cipher for encrypting Pinterest OAuth tokens at rest.
_fernet_instance: Fernet | None = None


def _init_fernet() -> Fernet:
    """Lazy-initialize Fernet with a valid 32-byte base64-encoded key."""
    global _fernet_instance
    if _fernet_instance is not None:
        return _fernet_instance

    raw_key: str | None = getattr(settings, "TOKEN_ENCRYPTION_KEY", None)

    if raw_key:
        # Try the key as-is (standard Fernet base64 string)
        try:
            _fernet_instance = Fernet(raw_key.encode())
            return _fernet_instance
        except Exception:
            pass

        # Fallback: user may have pasted a 64-char hex string
        try:
            key_bytes = bytes.fromhex(raw_key)
            if len(key_bytes) != 32:
                raise ValueError("hex key must be exactly 64 characters (32 bytes)")
            b64_key = base64.urlsafe_b64encode(key_bytes)
            _fernet_instance = Fernet(b64_key)
            return _fernet_instance
        except Exception as exc:
            raise ValueError(
                "TOKEN_ENCRYPTION_KEY is invalid. "
                "Generate a fresh key with: "
                "python -c \"from cryptography.fernet import Fernet; print(Fernet.generate_key().decode())\""
            ) from exc

    # Deterministic fallback (dev only — not recommended for production)
    derived = hashlib.sha256(settings.SECRET_KEY.encode()).digest()
    b64_key = base64.urlsafe_b64encode(derived)
    _fernet_instance = Fernet(b64_key)
    return _fernet_instance


def encrypt_pinterest_token(plain_token: str) -> str:
    """Encrypt a Pinterest access or refresh token before database storage."""
    fernet = _init_fernet()
    return fernet.encrypt(plain_token.encode()).decode()


def decrypt_pinterest_token(encrypted_token: str) -> str:
    """Decrypt a Pinterest token retrieved from the database."""
    fernet = _init_fernet()
    try:
        return fernet.decrypt(encrypted_token.encode()).decode()
    except InvalidToken as exc:
        raise ValueError("invalid or corrupted pinterest token") from exc


def mask_pinterest_token(token: str) -> str:
    """Return a masked copy safe for logs (e.g., 'p-AQ...X8Z')."""
    if len(token) <= 8:
        return "***"
    return f"{token[:3]}...{token[-3:]}"


# Pinterest OAuth state-token helpers (CSRF protection)
def create_pinterest_state_token(user_id: str | int, nonce: str) -> str:
    """
    Create a short-lived JWT state parameter for Pinterest OAuth initiation.
    Pinterest returns this unchanged in the callback so we can verify the user
    and prevent CSRF attacks.
    """
    now = datetime.now(timezone.utc)
    payload: dict[str, Any] = {
        "sub": str(user_id),
        "nonce": nonce,
        "iat": int(now.timestamp()),
        "exp": int((now + timedelta(minutes=10)).timestamp()),
        "type": "pinterest_oauth_state",
    }
    return jwt.encode(payload, settings.SECRET_KEY, algorithm=settings.ALGORITHM)


def decode_pinterest_state_token(state: str) -> dict[str, Any]:
    """Decode and verify the state JWT returned by Pinterest."""
    try:
        return jwt.decode(state, settings.SECRET_KEY, algorithms=[settings.ALGORITHM])
    except JWTError as exc:
        raise ValueError("invalid pinterest oauth state token") from exc


# Expiry helpers
def calculate_pinterest_expiry(expires_in_seconds: int) -> datetime:
    """Convert Pinterest's relative expires_in to an absolute UTC datetime."""
    return datetime.now(timezone.utc) + timedelta(seconds=expires_in_seconds)


def is_pinterest_token_expired(expires_at: datetime, buffer_minutes: int = 5) -> bool:
    """
    Return True if the token is expired or will expire within the buffer window.
    Default 5-minute buffer avoids race conditions during API calls.
    """
    return datetime.now(timezone.utc) >= (expires_at - timedelta(minutes=buffer_minutes))


pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")


def hash_password(plain: str) -> str:
    return pwd_context.hash(plain)


def verify_password(plain: str, hashed: str) -> bool:
    try:
        return pwd_context.verify(plain, hashed)
    except Exception:
        return False


def _create_token(subject: str | int, expires_delta: timedelta, token_type: str) -> str:
    now = datetime.now(timezone.utc)
    payload: dict[str, Any] = {
        "sub": str(subject),
        "iat": int(now.timestamp()),
        "exp": int((now + expires_delta).timestamp()),
        "type": token_type,
    }
    return jwt.encode(payload, settings.SECRET_KEY, algorithm=settings.ALGORITHM)


def create_access_token(subject: str | int) -> str:
    return _create_token(
        subject,
        timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES),
        "access",
    )


def create_refresh_token(subject: str | int) -> str:
    return _create_token(
        subject,
        timedelta(days=settings.REFRESH_TOKEN_EXPIRE_DAYS),
        "refresh",
    )


def decode_token(token: str) -> dict[str, Any]:
    try:
        return jwt.decode(token, settings.SECRET_KEY, algorithms=[settings.ALGORITHM])
    except JWTError as exc:
        raise ValueError("invalid token") from exc

