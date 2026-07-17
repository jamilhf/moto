from fastapi import Depends, FastAPI

from app.dependencies.auth import CurrentUser, get_current_user


def create_app() -> FastAPI:
    app = FastAPI(title="Moto API", version="0.1.0")

    @app.get("/health", tags=["system"])
    async def health() -> dict[str, str]:
        return {"status": "ok"}

    @app.get("/v1/me", tags=["account"])
    async def get_me(current_user: CurrentUser = Depends(get_current_user)) -> CurrentUser:
        """Return the identity derived exclusively from the verified Supabase JWT."""
        return current_user

    return app


app = create_app()
