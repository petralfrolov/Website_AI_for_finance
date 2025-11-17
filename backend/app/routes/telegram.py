from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from datetime import datetime, timedelta
import secrets
import string

from ..core.database import get_db
from ..core.config import settings
from ..auth.schemas import (
    TelegramTokenGenerate,
    TelegramTokenResponse,
    TelegramTokenVerify,
    TelegramTokenVerifyResponse
)
from ..models.telegram import TelegramToken
from ..models.user import User
from .auth import get_current_user

router = APIRouter(prefix="/telegram", tags=["telegram"])

def generate_secure_token(length: int = 32) -> str:
    """Генерация безопасного токена"""
    alphabet = string.ascii_letters + string.digits
    return ''.join(secrets.choice(alphabet) for _ in range(length))

@router.post("/generate-link", response_model=TelegramTokenResponse)
async def generate_telegram_link(
    request: TelegramTokenGenerate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Генерирует уникальную ссылку на Telegram бота с токеном"""

    # Удаляем старые истекшие токены пользователя
    expired_tokens = db.query(TelegramToken).filter(
        TelegramToken.user_id == current_user.id,
        TelegramToken.expires_at < datetime.utcnow(),
        TelegramToken.is_used == False
    ).all()

    for token in expired_tokens:
        db.delete(token)

    # Генерируем новый токен
    token_value = generate_secure_token()
    expires_at = datetime.utcnow() + timedelta(hours=settings.TELEGRAM_TOKEN_EXPIRY_HOURS)

    # Создаем запись в БД
    telegram_token = TelegramToken(
        user_id=current_user.id,
        token=token_value,
        expires_at=expires_at
    )

    db.add(telegram_token)
    db.commit()
    db.refresh(telegram_token)

    # Формируем ссылку на бота
    bot_username = request.bot_username or settings.TELEGRAM_BOT_USERNAME
    bot_link = f"https://t.me/{bot_username}?start={token_value}"

    return TelegramTokenResponse(
        token=token_value,
        bot_link=bot_link,
        expires_at=expires_at
    )

@router.post("/verify-token", response_model=TelegramTokenVerifyResponse)
async def verify_telegram_token(
    request: TelegramTokenVerify,
    db: Session = Depends(get_db)
):
    """Проверяет токен от Telegram бота и связывает аккаунт"""

    # Ищем токен в БД
    token_record = db.query(TelegramToken).filter(
        TelegramToken.token == request.token
    ).first()

    if not token_record:
        return TelegramTokenVerifyResponse(
            user_id=0,
            email="",
            username="",
            is_valid=False
        )

    # Проверяем не истек ли токен
    if token_record.expires_at < datetime.utcnow():
        return TelegramTokenVerifyResponse(
            user_id=0,
            email="",
            username="",
            is_valid=False
        )

    # Проверяем не был ли уже использован
    if token_record.is_used:
        return TelegramTokenVerifyResponse(
            user_id=0,
            email="",
            username="",
            is_valid=False
        )

    # Получаем пользователя
    user = db.query(User).filter(User.id == token_record.user_id).first()
    if not user:
        return TelegramTokenVerifyResponse(
            user_id=0,
            email="",
            username="",
            is_valid=False
        )

    # Обновляем токен - помечаем как использованный и сохраняем chat_id
    token_record.is_used = True
    token_record.telegram_chat_id = request.chat_id
    token_record.telegram_username = request.username

    db.commit()

    return TelegramTokenVerifyResponse(
        user_id=user.id,
        email=user.email,
        username=user.username,
        is_valid=True
    )

@router.get("/status")
async def get_telegram_status(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Получает статус подключения Telegram для текущего пользователя"""

    # Ищем активные токены пользователя
    tokens = db.query(TelegramToken).filter(
        TelegramToken.user_id == current_user.id,
        TelegramToken.is_used == True
    ).all()

    if tokens:
        latest_token = max(tokens, key=lambda t: t.created_at)
        return {
            "connected": True,
            "telegram_username": latest_token.telegram_username,
            "connected_at": latest_token.created_at
        }

    return {
        "connected": False,
        "telegram_username": None,
        "connected_at": None
    }
