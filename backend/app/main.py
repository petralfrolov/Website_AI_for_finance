from fastapi import FastAPI, HTTPException, Depends, Header, Query
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Optional
import httpx
from datetime import datetime
import logging
from sqlalchemy.orm import Session

from .core.config import settings
from .core.database import engine, Base, get_db
from .routes import auth, telegram
from .routes.auth import get_current_user_optional
from .models.user import User
from .models.telegram import TelegramToken

# Инициализация логгера
logger = logging.getLogger(__name__)

# Создаем таблицы в БД
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="FinLit API",
    description="Backend для портала финансовой грамотности",
    version="1.0.0"
)

# CORS настройки
app.add_middleware(
    CORSMiddleware,
    allow_origins=[settings.FRONTEND_URL],  # Только доверенные origins
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "DELETE"],  # Ограниченные методы
    allow_headers=["Authorization", "Content-Type", "Accept", "X-Admin-Key"],  # Добавили X-Admin-Key
)

# Подключаем роуты
app.include_router(auth.router)
app.include_router(telegram.router)


# Схема для AI запроса
class AIRequest(BaseModel):
    question: str
    context: Optional[str] = None


class AIResponse(BaseModel):
    answer: str


@app.get("/")
async def root():
    """Корневой endpoint"""
    return {
        "message": "FinLit API",
        "version": "1.0.0",
        "endpoints": {
            "auth": "/auth",
            "telegram": "/telegram",
            "docs": "/docs"
        }
    }


@app.post("/generate_answer", response_model=AIResponse)
async def generate_answer(request: AIRequest):
    """
    Прокси endpoint для AI генерации ответов.
    Перенаправляет запросы к вашему существующему AI API.
    """
    try:
        # Формируем полный промпт с вопросом и контекстом
        full_prompt = f"Вопрос пользователя: {request.question}"
        if request.context:
            full_prompt += f". Контекст вопроса: {request.context}"

        # Логирование для мониторинга (без чувствительных данных)
        logging.info(f"AI request processed for question length: {len(request.question)}")

        async with httpx.AsyncClient() as client:
            # Если у вас есть AI API на другом порту, раскомментируйте это:
            response = await client.post(
                f"{settings.AI_API_URL}/generate_answer",
                json={"question": full_prompt},
                timeout=30.0
            )
            result = response.json()
            answer = result.get("answer", result.get("response", ""))

            return {"answer": answer}

    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Ошибка при обращении к AI API: {str(e)}"
        )


# Dashboard data endpoint
@app.get("/api/v1/dashboard-data")
async def get_dashboard_data(
        telegram_id_query: Optional[str] = Query(None, alias="telegram_id"),  # Для админа
        x_admin_key: Optional[str] = Header(None),
        current_user: Optional[User] = Depends(get_current_user_optional),
        db: Session = Depends(get_db)
):
    """
    Получить данные дашборда.
    Доступно админу (X-Admin-Key + ?telegram_id=...)
    или аутентифицированному пользователю (Bearer Token).

    Делает прокси-запрос к бэкенду бота (api.py) на http://localhost:8001.
    """

    target_telegram_id: Optional[str] = None

    # --- 1. Определение прав доступа и target_telegram_id ---

    # Путь 1: Админ
    if x_admin_key:
        if x_admin_key != settings.ADMIN_API_KEY:
            logger.warning("Invalid admin key provided")
            raise HTTPException(status_code=403, detail="Invalid admin key")

        if not telegram_id_query:
            logger.warning("Admin access without telegram_id query param")
            raise HTTPException(status_code=400, detail="Admin must provide 'telegram_id' as a query parameter")

        target_telegram_id = telegram_id_query
        logger.info(f"Admin access granted for telegram_id: {target_telegram_id}")

    # Путь 2: Пользователь
    elif current_user:
        logger.info(f"User access granted for user_id: {current_user.id}")
        # Ищем связанный telegram_chat_id
        token_record = db.query(TelegramToken).filter(
            TelegramToken.user_id == current_user.id,
            TelegramToken.is_used == True
        ).order_by(TelegramToken.created_at.desc()).first()

        if not token_record or not token_record.telegram_chat_id:
            logger.warning(f"User {current_user.id} has no linked telegram account")
            raise HTTPException(status_code=404,
                                detail="Telegram account not linked. Please link your account via the bot.")

        target_telegram_id = token_record.telegram_chat_id
        logger.info(f"Found linked telegram_id: {target_telegram_id} for user_id: {current_user.id}")

    # Путь 3: Нет аутентификации
    else:
        logger.warning("Dashboard access attempt without credentials")
        raise HTTPException(status_code=401, detail="Not authenticated. Provide a valid user token or admin key.")

    # --- 2. Запрос к бэкенду бота (api.py) ---

    try:
        async with httpx.AsyncClient() as client:
            logger.info(f"Proxying dashboard request for telegram_id={target_telegram_id} to {settings.BOT_API_URL}")

            # Мы всегда должны использовать ADMIN_API_KEY для связи с бэкендом бота,
            # так как api.py (из прошлой задачи) защищен им.
            headers = {"X-Admin-Key": settings.ADMIN_API_KEY}
            params = {"telegram_id": target_telegram_id}

            response = await client.get(
                settings.BOT_API_URL,
                params=params,
                headers=headers,
                timeout=30.0
            )

            response.raise_for_status()  # Вызовет исключение для 4xx/5xx

            logger.info(f"Successfully proxied dashboard request for telegram_id={target_telegram_id}")
            return response.json()  # Возвращаем ответ от api.py как есть

    except httpx.HTTPStatusError as e:
        # Ошибка от самого api.py
        logger.error(f"Error from bot API (api.py): {e.response.status_code} - {e.response.text}")
        raise HTTPException(
            status_code=e.response.status_code,
            detail=f"Error from bot API: {e.response.text}"
        )
    except httpx.RequestError as e:
        # Ошибка сети (не удалось подключиться)
        logger.error(f"Could not connect to bot API (api.py) at {settings.BOT_API_URL}: {e}")
        raise HTTPException(
            status_code=502,  # Bad Gateway
            detail=f"Could not connect to bot API. Is it running on port 8001?"
        )
    except Exception as e:
        # Другие ошибки
        logger.error(f"An internal error occurred during proxy to bot API: {e}", exc_info=True)
        raise HTTPException(
            status_code=500,
            detail=f"An internal error occurred: {str(e)}"
        )


if __name__ == "__main__":
    import uvicorn

    # Этот запуск используется только для отладки.
    # Для запуска используется run.py
    uvicorn.run(app, host="0.0.0.0", port=8001)