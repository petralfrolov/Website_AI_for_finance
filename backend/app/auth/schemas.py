from pydantic import BaseModel, EmailStr, validator, Field
from typing import Optional, List, Dict
from datetime import datetime
import re


# Регистрация
class UserRegister(BaseModel):
    email: EmailStr = Field(..., description="Email адрес пользователя")
    username: str = Field(..., min_length=3, max_length=50, description="Имя пользователя")
    password: str = Field(..., min_length=8, max_length=128, description="Пароль (минимум 8 символов)")
    full_name: Optional[str] = Field(None, max_length=100, description="Полное имя пользователя")

    @validator('username')
    def username_alphanumeric(cls, v):
        if not re.match(r'^[a-zA-Z0-9_]+$', v):
            raise ValueError('Имя пользователя может содержать только буквы, цифры и подчеркивания')
        return v

    @validator('password')
    def password_strength(cls, v):
        if not re.search(r'[A-Z]', v):
            raise ValueError('Пароль должен содержать хотя бы одну заглавную букву')
        if not re.search(r'[a-z]', v):
            raise ValueError('Пароль должен содержать хотя бы одну строчную букву')
        if not re.search(r'\d', v):
            raise ValueError('Пароль должен содержать хотя бы одну цифру')
        if not re.search(r'[!@#$%^&*(),.?":{}|<>]', v):
            raise ValueError('Пароль должен содержать хотя бы один специальный символ')
        return v


# Вход
class UserLogin(BaseModel):
    email: EmailStr = Field(..., description="Email адрес")
    password: str = Field(..., min_length=1, max_length=128, description="Пароль")


# Токен
class Token(BaseModel):
    access_token: str
    token_type: str


# Данные из токена
class TokenData(BaseModel):
    email: Optional[str] = None


# Пользователь (ответ)
class UserResponse(BaseModel):
    id: int
    email: str
    username: str
    full_name: Optional[str] = None
    created_at: datetime
    # Поле telegram_chat_id удалено
    progress: Dict

    class Config:
        from_attributes = True


# Обновление прогресса
class ProgressUpdate(BaseModel):
    completed_lessons: Optional[List[int]] = None
    current_lesson_id: Optional[int] = None
    total_points: Optional[int] = None
    quiz_results: Optional[Dict] = None


# Telegram токены
class TelegramTokenGenerate(BaseModel):
    bot_username: Optional[str] = None  # Username бота в Telegram (опционально)


class TelegramTokenResponse(BaseModel):
    token: str
    bot_link: str
    expires_at: datetime


class TelegramTokenVerify(BaseModel):
    token: str
    chat_id: str
    username: Optional[str] = None


class TelegramTokenVerifyResponse(BaseModel):
    user_id: int
    email: str
    username: str
    is_valid: bool