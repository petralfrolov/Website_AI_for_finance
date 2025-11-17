import { motion } from 'framer-motion';
import { useState } from 'react';
import { ChevronLeft, ChevronRight, RotateCcw } from 'lucide-react';

interface FlashCard {
  term: string;
  definition: string;
}

interface FlashCardsProps {
  cards: FlashCard[];
}

const FlashCards = ({ cards }: FlashCardsProps) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);

  if (!cards || cards.length === 0) return null;

  const handleNext = () => {
    setIsFlipped(false);
    setCurrentIndex((prev) => (prev + 1) % cards.length);
  };

  const handlePrev = () => {
    setIsFlipped(false);
    setCurrentIndex((prev) => (prev - 1 + cards.length) % cards.length);
  };

  const currentCard = cards[currentIndex];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="glass rounded-[32px] p-6 shadow-2xl backdrop-blur-xl border border-white/20 mb-8"
    >
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-xl font-bold text-gray-800">Ключевые термины</h3>
        <span className="text-sm text-gray-600">
          {currentIndex + 1} / {cards.length}
        </span>
      </div>

      <div className="flex items-center gap-4">
        {/* Previous Button */}
        <motion.button
          whileHover={{ scale: 1.1, x: -3 }}
          whileTap={{ scale: 0.9 }}
          onClick={handlePrev}
          className="w-12 h-12 rounded-full glass flex items-center justify-center hover:bg-primary/10 transition-colors"
          style={{ outline: 'none' }}
        >
          <ChevronLeft className="w-6 h-6 text-primary" />
        </motion.button>

        {/* Card */}
        <div 
          className="flex-1 h-64 perspective-1000 cursor-pointer"
          onClick={() => setIsFlipped(!isFlipped)}
        >
          <motion.div
            animate={{ rotateY: isFlipped ? 180 : 0 }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            className="relative w-full h-full preserve-3d"
          >
            {/* Front */}
            <div className={`absolute inset-0 backface-hidden rounded-2xl glass border border-primary/20 flex items-center justify-center p-8 ${isFlipped ? 'invisible' : ''}`}>
              <p className="text-2xl font-bold text-center text-gray-800">
                {currentCard.term}
              </p>
            </div>

            {/* Back */}
            <div 
              className={`absolute inset-0 backface-hidden rounded-2xl glass border border-secondary/20 flex items-center justify-center p-8 ${!isFlipped ? 'invisible' : ''}`}
              style={{ transform: 'rotateY(180deg)' }}
            >
              <p className="text-lg text-center text-gray-700 leading-relaxed">
                {currentCard.definition}
              </p>
            </div>
          </motion.div>
        </div>

        {/* Next Button */}
        <motion.button
          whileHover={{ scale: 1.1, x: 3 }}
          whileTap={{ scale: 0.9 }}
          onClick={handleNext}
          className="w-12 h-12 rounded-full glass flex items-center justify-center hover:bg-primary/10 transition-colors"
          style={{ outline: 'none' }}
        >
          <ChevronRight className="w-6 h-6 text-primary" />
        </motion.button>
      </div>

      {/* Hint */}
      <div className="flex items-center justify-center gap-2 mt-4">
        <RotateCcw className="w-4 h-4 text-gray-400" />
        <p className="text-sm text-gray-500">
          Нажмите на карточку, чтобы перевернуть
        </p>
      </div>

      <style>{`
        .perspective-1000 {
          perspective: 1000px;
        }
        .preserve-3d {
          transform-style: preserve-3d;
        }
        .backface-hidden {
          backface-visibility: hidden;
        }
      `}</style>
    </motion.div>
  );
};

export default FlashCards;
