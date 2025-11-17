import type { JSX } from 'react';
import { motion } from 'framer-motion';
import { Clock, BookOpen, Award } from 'lucide-react';
import { useState, useEffect, useRef } from 'react';
import AIHelper from './AIHelper';
import FlashCards from './FlashCards';
import Quiz from './Quiz';

interface CourseContentProps {
  title: string;
  duration: string;
  content?: string[]; // Оставляем для обратной совместимости
  markdownContent?: string; // Новый проп для markdown контента
  flashCards?: Array<{ term: string; definition: string }>;
  quiz?: Array<{
    id: number;
    question: string;
    options: string[];
    correctAnswer: number;
    explanation?: string;
  }>;
  onComplete?: () => void;
  onNextLesson?: () => void;
  onPrevLesson?: () => void;
  hasNextLesson?: boolean;
  hasPrevLesson?: boolean;
  isLastLessonInModule?: boolean;
}

const CourseContent = ({ title, duration, content, markdownContent, flashCards, quiz, onComplete, onNextLesson, onPrevLesson, hasNextLesson, hasPrevLesson, isLastLessonInModule }: CourseContentProps) => {
  // Защита от undefined значений
  const safeTitle = title || 'Без названия';
  const safeDuration = duration || '0 мин';
  const safeMarkdownContent = markdownContent || '';
  const safeFlashCards = flashCards || [];
  const safeQuiz = quiz || [];
  const [selectedText, setSelectedText] = useState('');
  const [showAIHelper, setShowAIHelper] = useState(false);
  const contentRef = useRef<HTMLDivElement>(null);

  // Простой Markdown парсер
  const parseMarkdown = (text: string) => {
    if (!text || typeof text !== 'string') return [];

    const lines = text.split('\n');
    if (!lines || lines.length === 0) return [];
    const result: JSX.Element[] = [];
    let currentParagraph = '';
    let inList = false;
    let listItems: string[] = [];
    let listType: 'ul' | 'ol' | null = null;

    const flushParagraph = () => {
      if (currentParagraph.trim()) {
        result.push(
          <p key={`p-${result.length}`} className="text-gray-700 leading-relaxed mb-6">
            {parseInlineMarkdown(currentParagraph.trim())}
          </p>
        );
        currentParagraph = '';
      }
    };

    const flushList = () => {
      if (listItems.length > 0) {
        const ListComponent = listType === 'ol' ? 'ol' : 'ul';
        result.push(
          <ListComponent key={`list-${result.length}`} className={`text-gray-700 leading-relaxed mb-6 ${listType === 'ol' ? 'list-decimal' : 'list-disc'} list-inside ml-4`}>
            {listItems.map((item, idx) => (
              <li key={idx} className="mb-2">{parseInlineMarkdown(item)}</li>
            ))}
          </ListComponent>
        );
        listItems = [];
        inList = false;
        listType = null;
      }
    };

    const parseInlineMarkdown = (text: string) => {
      // Обработка inline элементов
      const parts = text.split(/(\*\*.*?\*\*|\*.*?\*|`.+?`)/g);
      return parts.map((part, idx) => {
        if (part.startsWith('**') && part.endsWith('**')) {
          return <strong key={idx} className="font-bold">{part.slice(2, -2)}</strong>;
        }
        if (part.startsWith('*') && part.endsWith('*')) {
          return <em key={idx} className="italic">{part.slice(1, -1)}</em>;
        }
        if (part.startsWith('`') && part.endsWith('`')) {
          return <code key={idx} className="bg-gray-100 px-1 py-0.5 rounded text-sm font-mono">{part.slice(1, -1)}</code>;
        }
        return part;
      });
    };

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i].trim();

      // Проверка на заголовок
      if (line.startsWith('# ')) {
        flushParagraph();
        flushList();
        result.push(
          <h2 key={`h2-${result.length}`} className="text-2xl font-bold text-gray-800 mb-4 mt-6">
            {line.substring(2)}
          </h2>
        );
        continue;
      }

      // Проверка на цитату
      if (line.startsWith('> ')) {
        flushParagraph();
        flushList();
        result.push(
          <blockquote key={`quote-${result.length}`} className="border-l-4 border-primary pl-4 italic text-gray-600 mb-6">
            {parseInlineMarkdown(line.substring(2))}
          </blockquote>
        );
        continue;
      }

      // Проверка на маркированный список
      if (line.startsWith('- ')) {
        flushParagraph();
        if (!inList || listType !== 'ul') {
          flushList();
          inList = true;
          listType = 'ul';
        }
        listItems.push(line.substring(2));
        continue;
      }

      // Проверка на нумерованный список
      const orderedListMatch = line.match(/^(\d+)\.\s(.+)$/);
      if (orderedListMatch) {
        flushParagraph();
        if (!inList || listType !== 'ol') {
          flushList();
          inList = true;
          listType = 'ol';
        }
        listItems.push(orderedListMatch[2]);
        continue;
      }

      // Пустая строка - завершаем список и параграф
      if (line === '') {
        flushParagraph();
        flushList();
        continue;
      }

      // Обычный текст
      if (currentParagraph) {
        currentParagraph += ' ' + line;
      } else {
        currentParagraph = line;
      }
    }

    // Финализация оставшихся элементов
    flushParagraph();
    flushList();

    return result;
  };

  useEffect(() => {
    const handleSelection = () => {
      const selection = window.getSelection();
      const text = selection?.toString().trim() || '';

      if (text.length > 0) {
        setSelectedText(text);
        setShowAIHelper(true);
      }
    };

    const contentElement = contentRef.current;
    if (contentElement) {
      contentElement.addEventListener('mouseup', handleSelection);
      contentElement.addEventListener('touchend', handleSelection);

      return () => {
        contentElement.removeEventListener('mouseup', handleSelection);
        contentElement.removeEventListener('touchend', handleSelection);
      };
    }
  }, []);


  return (
    <>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, delay: 0.3, ease: [0.16, 1, 0.3, 1] }}
        className="ml-80 mr-0 pt-24 pb-32 px-8"
      >
        <div className="max-w-4xl mx-auto">
          {/* Header */}
          <div className="glass rounded-[40px] p-8 md:p-10 shadow-2xl backdrop-blur-xl border border-white/20 mb-8">
            <div className="flex items-center gap-4 mb-4">
              <motion.div
                initial={{ scale: 0, rotate: -180 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
                className="w-12 h-12 rounded-2xl bg-gradient-to-br from-primary/20 to-secondary/20 flex items-center justify-center"
              >
                <BookOpen className="w-6 h-6 text-primary" />
              </motion.div>
              <div className="flex-1">
                <h1 className="text-3xl md:text-4xl font-bold text-gray-800 mb-2">
                  {safeTitle}
                </h1>
                <div className="flex items-center gap-2 text-gray-600">
                  <Clock className="w-4 h-4" />
                  <span className="text-sm">{safeDuration}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Content */}
          <div
            ref={contentRef}
            className="glass rounded-[40px] p-8 md:p-10 shadow-2xl backdrop-blur-xl border border-white/20 course-content-container"
          >
            <div className="prose prose-lg max-w-none">
              {markdownContent ? (
                // Рендеринг Markdown контента
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    delay: 0.5,
                    duration: 0.8,
                    ease: [0.16, 1, 0.3, 1]
                  }}
                  className="select-text cursor-text"
                >
                  {parseMarkdown(safeMarkdownContent)}
                </motion.div>
              ) : content ? (
                // Обратная совместимость с массивом параграфов
                content.map((paragraph, index) => (
                  <motion.p
                    key={index}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                      delay: 0.5 + index * 0.15,
                      duration: 0.8,
                      ease: [0.16, 1, 0.3, 1]
                    }}
                    className="text-gray-700 leading-relaxed mb-6 select-text cursor-text"
                  >
                    {paragraph}
                  </motion.p>
                ))
              ) : (
                <div className="text-gray-500 italic">Контент не найден</div>
              )}
            </div>

          </div>
          
          {/* Flash Cards */}
          {safeFlashCards.length > 0 && (
            <div className="mt-8">
              <FlashCards cards={safeFlashCards} />
            </div>
          )}
          
          {/* Quiz */}
          {safeQuiz.length > 0 && (
            <div className="mt-8">
              <Quiz questions={safeQuiz} />
            </div>
          )}
          
          {/* Complete Lesson Button */}
          {onComplete && isLastLessonInModule && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                delay: 0.7,
                duration: 0.8,
                ease: [0.16, 1, 0.3, 1]
              }}
              className="flex justify-center mt-8"
            >
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={onComplete}
                className="px-8 py-3 bg-gradient-to-r from-secondary to-primary text-white rounded-2xl font-medium shadow-lg hover:shadow-xl transition-all duration-300 flex items-center gap-2"
                style={{ outline: 'none' }}
              >
                <Award className="w-5 h-5" />
                Завершить последний урок модуля
              </motion.button>
            </motion.div>
          )}
          
          {/* Navigation buttons */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              delay: 0.8,
              duration: 0.8,
              ease: [0.16, 1, 0.3, 1]
            }}
            className="flex justify-between mt-12 pt-8 border-t border-gray-200"
          >
            <motion.button
              onClick={onPrevLesson}
              disabled={!hasPrevLesson}
              whileHover={hasPrevLesson ? { scale: 1.05, x: -5 } : {}}
              whileTap={hasPrevLesson ? { scale: 0.95 } : {}}
              transition={{ duration: 0.3 }}
              className={`px-6 py-3 glass rounded-2xl font-medium shadow-lg backdrop-blur-xl border border-white/20 transition-all duration-500 ${
                hasPrevLesson
                  ? 'hover:bg-primary/10 text-gray-700 cursor-pointer'
                  : 'opacity-50 cursor-not-allowed text-gray-400'
              }`}
              style={{ outline: 'none' }}
            >
              ← Предыдущий урок
            </motion.button>

            <motion.button
              onClick={onNextLesson}
              disabled={!hasNextLesson}
              whileHover={hasNextLesson ? { scale: 1.05, x: 5 } : {}}
              whileTap={hasNextLesson ? { scale: 0.95 } : {}}
              transition={{ duration: 0.3 }}
              className={`px-6 py-3 rounded-2xl font-medium shadow-lg transition-all duration-500 ${
                hasNextLesson
                  ? 'bg-gradient-to-r from-primary to-primary-dark text-white hover:shadow-xl cursor-pointer'
                  : 'bg-gray-400 cursor-not-allowed text-gray-200'
              }`}
              style={{ outline: 'none' }}
            >
              Следующий урок →
            </motion.button>
          </motion.div>
        </div>
      </motion.div>

      {/* AI Helper - всегда показываем */}
      <AIHelper
        isVisible={showAIHelper}
        selectedText={selectedText}
      />
    </>
  );
};

export default CourseContent;