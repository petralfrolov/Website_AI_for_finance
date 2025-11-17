from sqlalchemy import Column, Integer, String, DateTime, ForeignKey, Boolean
from sqlalchemy.orm import relationship
from datetime import datetime
from ..core.database import Base

class TelegramToken(Base):
    __tablename__ = "telegram_tokens"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    token = Column(String, unique=True, index=True, nullable=False)
    telegram_chat_id = Column(String, nullable=True)  # ID чата в Telegram
    telegram_username = Column(String, nullable=True)  # Username в Telegram
    is_used = Column(Boolean, default=False)  # Был ли токен использован
    expires_at = Column(DateTime, nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)

    # Связь с пользователем
    user = relationship("User", back_populates="telegram_tokens")

    def __repr__(self):
        return f"<TelegramToken {self.token} for user {self.user_id}>"

# Добавим связь в модель User
# Это нужно будет добавить в user.py
# user.telegram_tokens = relationship("TelegramToken", back_populates="user")
