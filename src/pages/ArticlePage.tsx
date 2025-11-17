import { motion } from 'framer-motion';
import { ArrowLeft, Clock, TrendingUp } from 'lucide-react';
import { useNavigate, useParams } from 'react-router-dom';
import Header from '../components/Header';
import Navigation from '../components/Navigation';

const ArticlePage = () => {
  const navigate = useNavigate();
  const { id } = useParams();

  // Моковые данные статей
  const articles = [
    {
      id: 1,
      title: 'Как начать инвестировать с нуля: Полное руководство для новичков',
      category: 'Инвестиции',
      readTime: '12 мин',
      date: '11.10.2025',
      author: 'Алексей Иванов',
      image: '/src/assets/images/arcticle-1.png',
      content: `
# Как начать инвестировать с нуля: Полное руководство для новичков

## Введение

Инвестирование может показаться сложным и рискованным занятием, особенно если вы только начинаете свой путь в мире финансов. Однако, с правильным подходом, инвестиции могут стать надежным способом сохранить и приумножить ваши сбережения. В этом руководстве мы разберем все этапы от нуля до первых успешных инвестиций.

## Шаг 1: Поставьте финансовые цели

Прежде чем начать инвестировать, определите, зачем вам это нужно:

- **Краткосрочные цели**: накопить на машину, отпуск или ремонт через 1-3 года
- **Среднесрочные цели**: образование детей, первоначальный взнос на квартиру через 3-7 лет
- **Долгосрочные цели**: пенсия, крупные покупки через 7+ лет

**Важно**: Чем длиннее горизонт инвестирования, тем больше возможностей для роста капитала.

## Шаг 2: Создайте финансовую подушку

Прежде чем инвестировать, убедитесь, что у вас есть "финансовая подушка безопасности":

- **Размер**: 3-6 месячных расходов
- **Хранение**: на высоколиквидных счетах (вклады, накопительные счета)
- **Цель**: защита от непредвиденных расходов

## Шаг 3: Изучите основы

### Основные понятия:
- **Акции**: доля в компании, право на часть прибыли
- **Облигации**: долговые ценные бумаги с фиксированным доходом
- **Фонды**: коллективные инвестиции (ETF, ПИФы)
- **Диверсификация**: распределение рисков между разными активами

### Риски инвестирования:
- Рыночный риск
- Инфляционный риск
- Валютный риск
- Ликвидный риск

## Шаг 4: Выберите брокера

Для инвестиций в России вам понадобится брокерский счет:

**Популярные брокеры:**
- Тинькофф Инвестиции
- БКС Мир Инвестиций
- ВТБ Мои Инвестиции
- СберИнвестор

**Критерии выбора:**
- Низкие комиссии
- Удобное мобильное приложение
- Качественная поддержка
- Доступные инструменты

## Шаг 5: Начните с малого

### Первая инвестиция:
- **Сумма**: начните с 5,000-10,000 рублей
- **Инструмент**: ETF-фонды или акции крупных компаний
- **Стратегия**: регулярные небольшие инвестиции (долив)

### Пример портфеля новичка:
- 70% - ETF на российский рынок
- 20% - ETF на мировой рынок
- 10% - консервативные облигации

## Шаг 6: Обучайтесь и развивайтесь

### Источники знаний:
- Книги: "Разумный инвестор" Бенджамина Грэма
- Курсы: на платформах типа Coursera, Stepik
- Блоги: ведущих инвесторов и аналитиков
- Подкасты: финансовые подкасты

### Важные принципы:
- Не вкладывайте деньги, которые могут понадобиться срочно
- Не пытайтесь "переиграть" рынок
- Регулярно пересматривайте портфель
- Не паникуйте во время падений рынка

## Шаг 7: Налоговые аспекты

### В России:
- **Налог на доходы**: 13% для физлиц
- **Инвестиционный вычет**: до 400,000 рублей в год
- **Льготные счета**: ИИС с налоговыми льготами

## Заключение

Инвестирование - это марафон, а не спринт. Главное - начать, даже с небольших сумм, и регулярно пополнять свои знания и портфель. Помните, что все великие инвесторы когда-то были новичками и учились на своих ошибках.

**Удачи в инвестициях! И не верьте LLM советам)))**

      `
    }
  ];

  const article = articles.find(a => a.id === parseInt(id || '1'));

  if (!article) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-800 mb-4">Статья не найдена</h1>
          <button
            onClick={() => navigate('/articles')}
            className="px-6 py-3 bg-primary text-white rounded-lg hover:bg-primary-dark transition-colors"
          >
            Вернуться к статьям
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen relative overflow-hidden pb-24">
      {/* Header */}
      <Header />

      {/* Animated background gradients */}
      <div className="fixed inset-0 -z-10">
        <div className="absolute -top-1/2 -left-1/2 w-full h-full bg-gradient-to-br from-primary/3 to-transparent rounded-full blur-3xl" />
        <div className="absolute -bottom-1/2 -right-1/2 w-full h-full bg-gradient-to-tl from-secondary/3 to-transparent rounded-full blur-3xl" />
      </div>

      {/* Back button */}
      <div className="relative z-10 pt-32 px-4">
        <motion.button
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.3 }}
          onClick={() => navigate('/articles')}
          className="flex items-center gap-2 text-gray-600 hover:text-primary transition-colors mb-6"
          style={{ outline: 'none' }}
        >
          <ArrowLeft className="w-5 h-5" />
          Назад к статьям
        </motion.button>
      </div>

      {/* Main content */}
      <div className="relative z-10 px-4 pb-8">
        <div className="max-w-4xl mx-auto">
          {/* Article header */}
          <motion.header
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="mb-8"
          >
            {/* Category badge */}
            <div className="flex items-center gap-2 mb-4">
              <div className="glass rounded-full px-4 py-2 backdrop-blur-xl inline-flex">
                <span className="text-primary text-sm font-medium flex items-center gap-2">
                  <TrendingUp className="w-4 h-4" />
                  {article.category}
                </span>
              </div>
            </div>

            {/* Title */}
            <h1 className="text-4xl md:text-5xl font-bold text-gray-800 mb-6 leading-tight">
              {article.title}
            </h1>

            {/* Meta info */}
            <div className="flex flex-wrap items-center gap-6 text-gray-600 mb-8">
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4" />
                <span>{article.readTime}</span>
              </div>
              <div className="flex items-center gap-2">
                <span>{article.author}</span>
              </div>
              <div className="flex items-center gap-2">
                <span>{new Date(article.date).toLocaleDateString('ru-RU')}</span>
              </div>
            </div>
          </motion.header>

          {/* Article image */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="mb-8"
          >
            <img
              src={article.image}
              alt={article.title}
              className="w-full h-64 md:h-96 object-cover rounded-2xl shadow-lg"
            />
          </motion.div>

          {/* Article content */}
          <motion.article
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
            className="prose prose-lg max-w-none"
          >
            {article.content
              .split('\n')
              .map((line, index) => {
                // Headers
                if (line.startsWith('# ')) {
                  return (
                    <h1 key={index} className="text-3xl font-bold text-gray-800 mt-8 mb-4">
                      {line.substring(2)}
                    </h1>
                  );
                }
                if (line.startsWith('## ')) {
                  return (
                    <h2 key={index} className="text-2xl font-bold text-gray-800 mt-6 mb-3">
                      {line.substring(3)}
                    </h2>
                  );
                }
                if (line.startsWith('### ')) {
                  return (
                    <h3 key={index} className="text-xl font-bold text-gray-800 mt-5 mb-2">
                      {line.substring(4)}
                    </h3>
                  );
                }

                // Bold and italic
                const processedLine = line
                  .replace(/\*\*(.+?)\*\*/g, '<strong class="font-semibold">$1</strong>')
                  .replace(/\*(.+?)\*/g, '<em class="italic">$1</em>');

                // Lists
                if (line.startsWith('- ') || line.startsWith('* ')) {
                  return (
                    <li key={index} className="mb-1 ml-4">
                      <span dangerouslySetInnerHTML={{ __html: processedLine.substring(2) }} />
                    </li>
                  );
                }

                // Empty lines become paragraphs
                if (line.trim() === '') {
                  return <br key={index} />;
                }

                // Regular paragraphs
                return (
                  <p key={index} className="mb-4 text-gray-700 leading-relaxed">
                    <span dangerouslySetInnerHTML={{ __html: processedLine }} />
                  </p>
                );
              })}
          </motion.article>
        </div>
      </div>

      {/* Bottom elements */}
      <Navigation />
    </div>
  );
};

export default ArticlePage;
