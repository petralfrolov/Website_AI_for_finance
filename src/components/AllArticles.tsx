import { motion } from 'framer-motion';
import { Clock, User, ArrowRight } from 'lucide-react';

interface Article {
  id: number;
  title: string;
  excerpt: string;
  author: string;
  readTime: string;
  category: string;
  date: string;
}

const AllArticles = () => {
  const articles: Article[] = [
    {
      id: 1,
      title: 'Финансовая грамотность: с чего начать',
      excerpt: 'Базовые принципы управления финансами для начинающих',
      author: 'Бахмутов Сергей',
      readTime: '5 мин',
      category: 'Основы',
      date: '10.11.2025'
    },
    {
      id: 2,
      title: 'Инвестиции в акции: пошаговое руководство',
      excerpt: 'Как выбрать акции и построить диверсифицированный портфель',
      author: 'Фролов Петр',
      readTime: '10 мин',
      category: 'Инвестиции',
      date: '08.11.2025'
    },
    {
      id: 3,
      title: 'Кредиты и займы: как не попасть в долговую яму',
      excerpt: 'Правила безопасного использования кредитов',
      author: 'Елена Смирнова',
      readTime: '7 мин',
      category: 'Кредиты',
      date: '05.11.2025'
    },
    {
      id: 4,
      title: 'Налоговые вычеты: как вернуть деньги из бюджета',
      excerpt: 'Полный гид по налоговым вычетам для физических лиц',
      author: 'Сергей Козлов',
      readTime: '12 мин',
      category: 'Налоги',
      date: '03.11.2025'
    },
    {
      id: 5,
      title: 'Криптовалюты: стоит ли инвестировать в 2025',
      excerpt: 'Анализ рынка криптовалют и перспективы инвестирования',
      author: 'Дмитрий Волков',
      readTime: '9 мин',
      category: 'Крипто',
      date: '01.11.2025'
    },
    {
      id: 6,
      title: 'Страхование жизни: защита для вас и вашей семьи',
      excerpt: 'Как выбрать правильную страховую программу',
      author: 'Ольга Морозова',
      readTime: '8 мин',
      category: 'Страхование',
      date: '28.10.2025'
    }
  ];

  return (
    <div className="max-w-7xl mx-auto px-6 py-12">
      <motion.h2
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-3xl md:text-4xl font-bold text-gray-800 mb-8"
      >
        Все статьи
      </motion.h2>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {articles.map((article, index) => (
          <motion.div
            key={article.id}
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            whileHover={{ y: -8, scale: 1.02 }}
            className="group cursor-pointer"
          >
            <div className="glass rounded-3xl p-6 shadow-xl backdrop-blur-xl border border-white/20 h-full flex flex-col hover:shadow-2xl transition-all duration-300">
              {/* Category Badge */}
              <div className="inline-flex items-center gap-2 mb-4">
                <span className="px-3 py-1 bg-gradient-to-r from-primary/10 to-secondary/10 text-primary text-xs font-medium rounded-full">
                  {article.category}
                </span>
                <span className="text-xs text-gray-400">{article.date}</span>
              </div>

              {/* Title */}
              <h3 className="text-xl font-bold text-gray-800 mb-3 group-hover:text-primary transition-colors line-clamp-2">
                {article.title}
              </h3>

              {/* Excerpt */}
              <p className="text-gray-600 text-sm mb-4 flex-grow line-clamp-2">
                {article.excerpt}
              </p>

              {/* Footer */}
              <div className="flex items-center justify-between pt-4 border-t border-gray-200">
                <div className="flex flex-col gap-1">
                  <div className="flex items-center gap-2 text-gray-500 text-xs">
                    <User className="w-3 h-3" />
                    <span>{article.author}</span>
                  </div>
                  <div className="flex items-center gap-2 text-gray-500 text-xs">
                    <Clock className="w-3 h-3" />
                    <span>{article.readTime}</span>
                  </div>
                </div>

                <motion.div
                  whileHover={{ x: 5 }}
                  className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center group-hover:bg-primary transition-colors duration-300"
                >
                  <ArrowRight className="w-4 h-4 text-primary group-hover:text-white transition-colors" />
                </motion.div>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Load More Button */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.6 }}
        className="flex justify-center mt-12"
      >
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          className="px-8 py-4 glass rounded-2xl font-medium shadow-xl backdrop-blur-xl border border-white/20 hover:bg-primary/10 transition-all duration-300 text-gray-700 hover:text-primary"
          style={{ outline: 'none' }}
        >
          Загрузить еще
        </motion.button>
      </motion.div>
    </div>
  );
};

export default AllArticles;
