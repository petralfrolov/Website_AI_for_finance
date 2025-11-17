from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer
from sqlalchemy.orm import Session
from datetime import timedelta
import time
from typing import Optional

from ..core.database import get_db
from ..core.security import verify_password, get_password_hash, create_access_token, decode_token
from ..core.config import settings
from ..models.user import User
from ..auth.schemas import UserRegister, UserLogin, Token, UserResponse, ProgressUpdate

router = APIRouter(prefix="/auth", tags=["authentication"])

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/auth/login", auto_error=False)

# Исключение для аутентификации
credentials_exception = HTTPException(
    status_code=status.HTTP_401_UNAUTHORIZED,
    detail="Не удалось проверить учетные данные",
    headers={"WWW-Authenticate": "Bearer"},
)


# Получение текущего пользователя по токену
async def get_current_user(token: str = Depends(oauth2_scheme), db: Session = Depends(get_db)) -> User:
    if token is None:
        raise credentials_exception

    payload = decode_token(token)
    if payload is None:
        raise credentials_exception

    email: str = payload.get("sub")
    if email is None:
        raise credentials_exception

    user = db.query(User).filter(User.email == email).first()
    if user is None:
        raise credentials_exception

    return user


# Новая функция: опциональное получение пользователя
async def get_current_user_optional(token: Optional[str] = Depends(oauth2_scheme), db: Session = Depends(get_db)) -> \
Optional[User]:
    if token is None:
        return None  # Нет токена, возвращаем None

    try:
        payload = decode_token(token)
        if payload is None:
            return None  # Невалидный токен

        email: str = payload.get("sub")
        if email is None:
            return None  # Нет email в токене

        user = db.query(User).filter(User.email == email).first()
        if user is None:
            return None  # Пользователь не найден

        return user
    except Exception:
        return None  # Любая ошибка декодирования


@router.post("/register", response_model=UserResponse, status_code=status.HTTP_201_CREATED)
async def register(user_data: UserRegister, db: Session = Depends(get_db)):
    """Регистрация нового пользователя"""

    # Проверяем, существует ли email
    existing_user = db.query(User).filter(User.email == user_data.email).first()
    if existing_user:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Email уже зарегистрирован"
        )

    # Проверяем, существует ли username
    existing_username = db.query(User).filter(User.username == user_data.username).first()
    if existing_username:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Имя пользователя уже занято"
        )

    # Создаем нового пользователя
    hashed_password = get_password_hash(user_data.password)
    new_user = User(
        email=user_data.email,
        username=user_data.username,
        hashed_password=hashed_password,
        full_name=user_data.full_name
    )

    db.add(new_user)
    db.commit()
    db.refresh(new_user)

    return new_user


@router.post("/login", response_model=Token)
async def login(user_credentials: UserLogin, db: Session = Depends(get_db)):
    """Вход пользователя"""

    # Находим пользователя
    user = db.query(User).filter(User.email == user_credentials.email).first()

    if not user or not verify_password(user_credentials.password, user.hashed_password):
        # Небольшая задержка для защиты от brute force
        time.sleep(0.5)
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Неверный email или пароль",
            headers={"WWW-Authenticate": "Bearer"},
        )

    # Создаем токен
    access_token_expires = timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)
    access_token = create_access_token(
        data={"sub": user.email},
        expires_delta=access_token_expires
    )

    return {"access_token": access_token, "token_type": "bearer"}


@router.get("/me", response_model=UserResponse)
async def get_me(current_user: User = Depends(get_current_user)):
    """Получить информацию о текущем пользователе"""
    return current_user


@router.put("/progress", response_model=UserResponse)
async def update_progress(
        progress_data: ProgressUpdate,
        current_user: User = Depends(get_current_user),
        db: Session = Depends(get_db)
):
    """Обновление прогресса пользователя"""

    # Обновляем прогресс
    current_progress = current_user.progress or {}

    if progress_data.completed_lessons is not None:
        current_progress["completed_lessons"] = progress_data.completed_lessons
    if progress_data.current_lesson_id is not None:
        current_progress["current_lesson_id"] = progress_data.current_lesson_id
    if progress_data.total_points is not None:
        current_progress["total_points"] = progress_data.total_points
    if progress_data.quiz_results is not None:
        current_progress["quiz_results"] = progress_data.quiz_results

    current_user.progress = current_progress
    db.commit()
    db.refresh(current_user)

    return current_user