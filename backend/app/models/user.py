from sqlalchemy import Column, Integer, String, DateTime, JSON
from sqlalchemy.orm import relationship
from datetime import datetime
from ..core.database import Base


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    email = Column(String, unique=True, index=True, nullable=False)
    username = Column(String, unique=True, index=True, nullable=False)
    hashed_password = Column(String, nullable=False)
    full_name = Column(String, nullable=True)
    # Поля telegram_chat_id и telegram_username удалены из этой модели
    created_at = Column(DateTime, default=datetime.utcnow)

    # Прогресс обучения (JSON)
    progress = Column(JSON, default={
        "completed_lessons": [],
        "current_lesson_id": 1,
        "total_points": 0,
        "quiz_results": {}
    })

    # Связь с Telegram токенами
    telegram_tokens = relationship("TelegramToken", back_populates="user")

    def __repr__(self):
        return f"<User {self.email}>"