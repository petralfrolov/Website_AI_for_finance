# FinLit Backend API

## Установка

```bash
cd backend
pip install -r requirements.txt
```

## Запуск

```bash
python run.py
```

Сервер запустится на `http://localhost:8000`

## API Documentation

После запуска откройте: `http://localhost:8000/docs`

## Endpoints

### Authentication
- `POST /auth/register` - Регистрация
- `POST /auth/login` - Вход
- `GET /auth/me` - Текущий пользователь
- `PUT /auth/progress` - Обновление прогресса

### AI
- `POST /generate_answer` - Генерация ответа (proxy к AI API)

## База данных

SQLite файл: `finlit.db` (создается автоматически)
