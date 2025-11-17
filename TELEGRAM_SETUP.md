# 🚀 Настройка Telegram Бота для FinLit

## 📋 Что реализовано

✅ **Backend API:**
- Генерация уникальных токенов для каждого пользователя
- Хранение токенов в БД с временем истечения (24 часа)
- Проверка токенов ботом
- Связывание Telegram аккаунтов с пользователями

✅ **Frontend:**
- Кнопка "Подключить Telegram" в профиле
- Отображение статуса подключения
- Генерация и копирование ссылок на бота

✅ **База данных:**
- Таблица `telegram_tokens` с полями:
  - `id`, `user_id`, `token`, `telegram_chat_id`
  - `telegram_username`, `is_used`, `expires_at`, `created_at`

## 🔧 Настройка бота

### 1. Создайте бота в Telegram
1. Напишите [@BotFather](https://t.me/botfather)
2. `/newbot` - создать нового бота
3. Укажите имя и username бота
4. Сохраните API токен (нужен для самого бота)

### 2. Настройте username бота
В файле `backend/app/core/config.py` замените:
```python
TELEGRAM_BOT_USERNAME: str = "ваш_бот_username"  # без @
```

### 3. Код для Telegram бота

```python
import requests
from telegram import Update, Bot
from telegram.ext import Application, CommandHandler, ContextTypes

# Замените на ваш API токен от BotFather
TELEGRAM_BOT_TOKEN = "ВАШ_БОТ_ТОКЕН"
API_BASE_URL = "http://localhost:8000/api"  # замените на ваш реальный URL

async def start(update: Update, context: ContextTypes.DEFAULT_TYPE):
    """Обработка команды /start с токеном"""
    user = update.effective_user
    args = context.args

    if args and len(args) > 0:
        token = args[0]

        # Проверяем токен через API
        response = requests.post(f"{API_BASE_URL}/telegram/verify-token", json={
            "token": token,
            "chat_id": str(user.id),
            "username": user.username
        })

        if response.status_code == 200:
            data = response.json()
            if data["is_valid"]:
                await update.message.reply_text(
                    f"✅ Аккаунт успешно подключен!\n"
                    f"Привет, {data['username']}! 🎉\n\n"
                    "Теперь вы будете получать уведомления о прогрессе обучения."
                )
                return
            else:
                await update.message.reply_text("❌ Токен недействителен или истек.")
        else:
            await update.message.reply_text("❌ Ошибка подключения. Попробуйте позже.")
    else:
        await update.message.reply_text(
            "👋 Привет! Для подключения"
            "используйте ссылку из вашего профиля."
        )

def main():
    application = Application.builder().token(TELEGRAM_BOT_TOKEN).build()
    application.add_handler(CommandHandler("start", start))
    application.run_polling()

if __name__ == '__main__':
    main()
```

### 4. Запуск бота

1. Установите зависимости:
```bash
pip install python-telegram-bot requests
```

2. Замените `TELEGRAM_BOT_TOKEN` на ваш токен
3. Замените `API_BASE_URL` на URL вашего backend
4. Запустите бота:
```bash
python bot.py
```

## 🔄 Как это работает

1. **Пользователь** заходит в профиль → нажимает "Подключить Telegram"
2. **Frontend** вызывает `/api/telegram/generate-link`
3. **Backend** генерирует уникальный токен и возвращает ссылку `https://t.me/bot_username?start=TOKEN`
4. **Пользователь** переходит по ссылке → бот получает команду `/start TOKEN`
5. **Бот** вызывает `/api/telegram/verify-token` с токеном и chat_id
6. **Backend** проверяет токен → связывает аккаунт → возвращает успех
7. **Бот** подтверждает подключение пользователю

## 📊 API Endpoints

### Генерация ссылки (требует авторизации)
```http
POST /api/telegram/generate-link
Authorization: Bearer <jwt_token>
Content-Type: application/json

{
  "bot_username": "finlit_bot"
}
```
**Ответ:**
```json
{
  "token": "abc123def456...",
  "bot_link": "https://t.me/finlit_bot?start=abc123def456",
  "expires_at": "2024-11-15T10:30:00Z"
}
```

### Проверка токена (для бота)
```http
POST /api/telegram/verify-token
Content-Type: application/json

{
  "token": "abc123def456...",
  "chat_id": "123456789",
  "username": "user123"
}
```
**Ответ:**
```json
{
  "user_id": 1,
  "email": "user@example.com",
  "username": "user123",
  "is_valid": true
}
```

### Статус подключения (требует авторизации)
```http
GET /api/telegram/status
Authorization: Bearer <jwt_token>
```
**Ответ:**
```json
{
  "connected": true,
  "telegram_username": "user123",
  "connected_at": "2024-11-15T09:30:00Z"
}
```

## ⚙️ Настройки

В `backend/app/core/config.py`:
```python
TELEGRAM_BOT_USERNAME: str = "finlit_bot"        # Username бота без @
TELEGRAM_TOKEN_EXPIRY_HOURS: int = 24            # Время жизни токена
```

## 🧪 Тестирование

1. Запустите backend и frontend
2. Зарегистрируйтесь/войдите
3. Перейдите в профиль
4. Нажмите "Подключить Telegram"
5. Скопируйте ссылку и откройте в браузере
6. Проверьте что бот отвечает корректно

## 📱 Возможные улучшения

- Отправка уведомлений о новых уроках
- Уведомления о завершенных уроках
- Ежедневные напоминания
- Статистика через бота
- Отключение Telegram аккаунта
