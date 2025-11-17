import { motion } from 'framer-motion';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import storiesImage2 from '../assets/images/story-2.png';
import storiesImage1 from '../assets/images/story-1.png';
import storiesImage3 from '../assets/images/story-3.png';


interface Story {
  id: number;
  title: string;
  description: string;
  image: string;
  viewed: boolean;
}

const StoriesCard = () => {
  const navigate = useNavigate();
  const [stories, setStories] = useState<Story[]>([
    { 
      id: 1, 
      title: 'Интересные статьи',
      description: 'Узнавайте новое из наших статей',
      image: storiesImage1, 
      viewed: false 
    },
    { 
      id: 2, 
      title: 'Ведение личного бюджета', 
      description: 'Следите за финансами с помощью нашего чат-бота',
      image: storiesImage2, 
      viewed: false 
    },
    { 
      id: 3, 
      title: 'Интерактивные курсы', 
      description: 'Проходите курсы по финансовой грамотности',
      image: storiesImage3, 
      viewed: false 
    },
  ]);

  const handleStoryClick = (id: number) => {
    // Помечаем историю как просмотренную
    setStories(stories.map(story =>
      story.id === id ? { ...story, viewed: true } : story
    ));

    // Навигация к соответствующему разделу
    switch (id) {
      case 1:
        navigate('/articles');
        break;
      case 2:
        navigate('/profile');
        break;
      case 3:
        navigate('/courses');
        break;
      default:
        break;
    }
  };

  return (
    <div className="w-full px-4 md:px-8 py-4">
      {/* Горизонтальный скролл - 3 карточки по центру */}
      <div className="flex gap-6 justify-center items-center max-w-5xl mx-auto">
        {stories.map((story, index) => (
          <motion.div
            key={story.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            whileHover={{ scale: 1.03, y: -5 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => handleStoryClick(story.id)}
            className="flex-shrink-0 w-56 h-80 cursor-pointer group focus:outline-none"
            style={{ outline: 'none' }}
          >
            <div className={`relative w-full h-full rounded-3xl overflow-hidden ${
              story.viewed 
                ? 'ring-2 ring-gray-300' 
                : 'ring-4 ring-primary'
            } transition-all duration-300 shadow-xl hover:shadow-2xl`}>
              {/* Изображение */}
              <div className="absolute inset-0 bg-gradient-to-br from-primary/20 to-secondary/20">
                <img 
                  src={story.image} 
                  alt={story.title}
                  className="w-full h-full object-cover opacity-80"
                />
              </div>
              
              {/* Градиент оверлей */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
              
              {/* Glass эффект на тексте */}
              <div className="absolute bottom-0 left-0 right-0 p-5 glass backdrop-blur-md">
                <h3 className="text-xl font-bold text-white mb-1">
                  {story.title}
                </h3>
                <p className="text-xs text-gray-200 leading-relaxed">
                  {story.description}
                </p>
              </div>
              
              {/* Индикатор просмотра */}
              {!story.viewed && (
                <div className="absolute top-4 right-4">
                  <motion.div
                    animate={{ scale: [1, 1.2, 1] }}
                    transition={{ duration: 2, repeat: Infinity }}
                    className="w-3 h-3 bg-primary rounded-full shadow-lg"
                  />
                </div>
              )}
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
};

export default StoriesCard;