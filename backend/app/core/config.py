from pydantic_settings import BaseSettings
import secrets


class Settings(BaseSettings):
    # JWT
    SECRET_KEY: str = secrets.token_urlsafe(64)  # Генерируем сильный ключ
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 15  # Сокращаем время жизни токена

    # Database
    DATABASE_URL: str = "sqlite:///./finlit.db"

    # CORS
    FRONTEND_URL: str = "https://vgsoft.site"

    # AI API
    AI_API_URL: str = "http://localhost:8000"

    # Telegram
    TELEGRAM_BOT_USERNAME: str = "vgfinance_bot"
    TELEGRAM_TOKEN_EXPIRY_HOURS: int = 24

    # Admin API
    ADMIN_API_KEY: str = secrets.token_urlsafe(32)  # Сильный API ключ

    # URL бэкенда бота (api.py)
    BOT_API_URL: str = "http://localhost:8001/api/v1/dashboard-data"

    class Config:
        env_file = ".env"


settings = Settings()