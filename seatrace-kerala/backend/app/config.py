from pydantic_settings import BaseSettings, SettingsConfigDict

class Settings(BaseSettings):
    database_url: str = "sqlite:///./seatrace.db"
    cors_origins: str = "http://localhost:5173"
    secret_key: str = "change-this-secret-in-production"
    access_token_expire_minutes: int = 1440
    public_base_url: str = "http://localhost:8000"
    demo_mode: bool = False

    model_config = SettingsConfigDict(env_file=".env.example", extra="ignore")

    @property
    def cors_origin_list(self):
        return [x.strip() for x in self.cors_origins.split(",") if x.strip()]

settings = Settings()
