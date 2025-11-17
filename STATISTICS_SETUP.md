# Настройка раздела Статистика

## Что было сделано:

1. **Создан файл** `src/pages/StatisticsPage.tsx` - страница с дашбордом финансовой статистики
2. **Добавлен маршрут** `/statistics` в `App.tsx` (защищенный)
3. **Исправлена навигация** - кнопка "Статистика" теперь переходит на страницу
4. **Интеграция с AuthContext** - статистика использует данные текущего пользователя

## Что нужно установить:

```bash
npm install recharts axios
```

## Переменные окружения:

Создайте файл `.env` в корне проекта:

```env
VITE_ADMIN_API_KEY=your-admin-api-key-here
VITE_API_BASE_URL=http://localhost:8001
```

## Как работает:

1. Пользователь авторизуется
2. Переходит в раздел "Статистика"
3. Загружаются данные из API: `GET /api/v1/dashboard-data?telegram_id={user.telegram_id}`
4. Отображаются графики баланса, расходов, бюджетов и т.д.

## API endpoint:

Backend должен иметь endpoint:
- `GET /api/v1/dashboard-data?telegram_id={telegram_id}`
- Header: `X-Admin-Key: {ADMIN_API_KEY}`

## Структура данных:

Ожидается ответ в формате:
```json
{
  "raw_data": {
    "user": {...},
    "accounts": [...],
    "transactions": [...],
    "categories": [...],
    "budgets": [...]
  },
  "analysis": {
    "budget_classification": {...},
    "analysis_insights": {...}
  }
}
```

## Готово к использованию! 📊
