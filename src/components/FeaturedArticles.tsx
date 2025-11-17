import { motion, AnimatePresence } from 'framer-motion';
import { useState } from 'react';
import { ChevronLeft, ChevronRight, Clock, TrendingUp } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import articleImage1 from '../assets/images/arcticle-1.png';

interface Article {
  id: number;
  title: string;
  description: string;
  image: string;
  readTime: string;
  category: string;
}

const FeaturedArticles = () => {
  const navigate = useNavigate();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [direction, setDirection] = useState(0);

  const articles: Article[] = [
    {
      id: 1,
      title: 'Как начать инвестировать с нуля: Полное руководство для новичков',
      description: 'Узнайте основные принципы инвестирования, как выбрать первые активы и избежать распространенных ошибок. Пошаговая инструкция для тех, кто хочет начать свой путь в мире инвестиций.',
      image: articleImage1,
      readTime: '12 мин',
      category: 'Инвестиции'
    },
    {
      id: 2,
      title: 'Личный бюджет: 7 правил эффективного управления финансами',
      description: 'Практические советы по планированию бюджета, контролю расходов и достижению финансовых целей. Научитесь управлять своими деньгами и создавать финансовую подушку безопасности.',
      image: '/src/assets/images/article-2.svg',
      readTime: '8 мин',
      category: 'Планирование'
    },
    {
      id: 3,
      title: 'Пассивный доход: 10 проверенных способов заработка в 2025',
      description: 'От дивидендных акций до недвижимости — разбираем все современные способы создания пассивного дохода. Реальные примеры и расчеты доходности.',
      image: '/src/assets/images/article-3.svg',
      readTime: '15 мин',
      category: 'Доход'
    }
  ];

  const slideVariants = {
    enter: (direction: number) => ({
      x: direction > 0 ? 1000 : -1000,
      opacity: 0,
      scale: 0.8
    }),
    center: {
      zIndex: 1,
      x: 0,
      opacity: 1,
      scale: 1
    },
    exit: (direction: number) => ({
      zIndex: 0,
      x: direction < 0 ? 1000 : -1000,
      opacity: 0,
      scale: 0.8
    })
  };

  const swipeConfidenceThreshold = 10000;
  const swipePower = (offset: number, velocity: number) => {
    return Math.abs(offset) * velocity;
  };

  const paginate = (newDirection: number) => {
    setDirection(newDirection);
    setCurrentIndex((prevIndex) => {
      let nextIndex = prevIndex + newDirection;
      if (nextIndex < 0) nextIndex = articles.length - 1;
      if (nextIndex >= articles.length) nextIndex = 0;
      return nextIndex;
    });
  };

  return (
    <div className="max-w-7xl mx-auto px-6 py-12">
      <motion.h2
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-3xl md:text-4xl font-bold text-gray-800 mb-8 text-center"
      >
        Статьи, подобранные специально для вас
      </motion.h2>

      <div className="relative h-[500px] flex items-center justify-center">
        {/* Navigation Arrows */}
        <motion.button
          whileHover={{ scale: 1.1, x: -5 }}
          whileTap={{ scale: 0.9 }}
          onClick={() => paginate(-1)}
          className="absolute left-4 z-20 glass rounded-full p-4 shadow-xl backdrop-blur-xl border border-white/20 hover:bg-primary/10 transition-colors duration-300"
          style={{ outline: 'none' }}
        >
          <ChevronLeft className="w-6 h-6 text-primary" />
        </motion.button>

        <motion.button
          whileHover={{ scale: 1.1, x: 5 }}
          whileTap={{ scale: 0.9 }}
          onClick={() => paginate(1)}
          className="absolute right-4 z-20 glass rounded-full p-4 shadow-xl backdrop-blur-xl border border-white/20 hover:bg-primary/10 transition-colors duration-300"
          style={{ outline: 'none' }}
        >
          <ChevronRight className="w-6 h-6 text-primary" />
        </motion.button>

        {/* Carousel */}
        <div className="relative w-full h-full overflow-hidden">
          <AnimatePresence initial={false} custom={direction} mode="wait">
            <motion.div
              key={currentIndex}
              custom={direction}
              variants={slideVariants}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{
                x: { type: "spring", stiffness: 300, damping: 30 },
                opacity: { duration: 0.2 },
                scale: { duration: 0.3 }
              }}
              drag="x"
              dragConstraints={{ left: 0, right: 0 }}
              dragElastic={1}
              onDragEnd={(_, { offset, velocity }) => {
                const swipe = swipePower(offset.x, velocity.x);

                if (swipe < -swipeConfidenceThreshold) {
                  paginate(1);
                } else if (swipe > swipeConfidenceThreshold) {
                  paginate(-1);
                }
              }}
              className="absolute inset-0 flex items-center justify-center cursor-grab active:cursor-grabbing"
            >
              <div className="w-full max-w-4xl mx-auto px-4">
                <div className="glass rounded-[40px] overflow-hidden shadow-2xl backdrop-blur-xl border border-white/20 group hover:shadow-3xl transition-all duration-300">
                  <div className="flex flex-col md:flex-row">
                    {/* Image */}
                    <div className="md:w-1/2 h-64 md:h-auto relative overflow-hidden">
                      <img
                        src={articles[currentIndex].image}
                        alt={articles[currentIndex].title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
                      
                      {/* Category badge */}
                      <div className="absolute top-4 left-4">
                        <div className="glass rounded-full px-4 py-2 backdrop-blur-xl">
                          <span className="text-white text-sm font-medium flex items-center gap-2">
                            <TrendingUp className="w-4 h-4" />
                            {articles[currentIndex].category}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Content */}
                    <div className="md:w-1/2 p-8 md:p-10 flex flex-col justify-center">
                      <h3 className="text-2xl md:text-3xl font-bold text-gray-800 mb-4 group-hover:text-primary transition-colors">
                        {articles[currentIndex].title}
                      </h3>
                      <p className="text-gray-600 text-base leading-relaxed mb-6">
                        {articles[currentIndex].description}
                      </p>
                      
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2 text-gray-500">
                          <Clock className="w-4 h-4" />
                          <span className="text-sm">{articles[currentIndex].readTime}</span>
                        </div>
                        
                        <motion.button
                          whileHover={{ scale: 1.05, x: 5 }}
                          whileTap={{ scale: 0.95 }}
                          onClick={() => navigate(`/articles/${articles[currentIndex].id}`)}
                          className="px-6 py-3 bg-gradient-to-r from-primary to-primary-dark text-white rounded-2xl font-medium shadow-lg hover:shadow-xl transition-all duration-300"
                          style={{ outline: 'none' }}
                        >
                          Читать
                        </motion.button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Indicators */}
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2 z-10">
          {articles.map((_, index) => (
            <motion.button
              key={index}
              onClick={() => {
                setDirection(index > currentIndex ? 1 : -1);
                setCurrentIndex(index);
              }}
              whileHover={{ scale: 1.2 }}
              className={`h-2 rounded-full transition-all duration-300 ${
                index === currentIndex 
                  ? 'w-8 bg-primary' 
                  : 'w-2 bg-gray-300 hover:bg-gray-400'
              }`}
              style={{ outline: 'none' }}
            />
          ))}
        </div>
      </div>
    </div>
  );
};

export default FeaturedArticles;
