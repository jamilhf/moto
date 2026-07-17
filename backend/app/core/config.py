from dataclasses import dataclass
from functools import lru_cache
import os
from typing import Optional


@dataclass(frozen=True)
class Settings:
    supabase_url: Optional[str]
    supabase_jwks_url: Optional[str]
    supabase_jwt_audience: str

    @property
    def supabase_jwt_issuer(self) -> Optional[str]:
        return f"{self.supabase_url.rstrip('/')}/auth/v1" if self.supabase_url else None


@lru_cache
def get_settings() -> Settings:
    supabase_url = os.getenv("SUPABASE_URL")
    return Settings(
        supabase_url=supabase_url,
        supabase_jwks_url=os.getenv("SUPABASE_JWKS_URL")
        or (f"{supabase_url.rstrip('/')}/auth/v1/.well-known/jwks.json" if supabase_url else None),
        supabase_jwt_audience=os.getenv("SUPABASE_JWT_AUDIENCE", "authenticated"),
    )
