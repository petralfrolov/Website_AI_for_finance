import { motion, AnimatePresence } from 'framer-motion';
import { useState } from 'react';
import { CheckCircle2, XCircle, RotateCcw, Trophy } from 'lucide-react';

interface QuizQuestion {
  id: number;
  question: string;
  options: string[];
  correctAnswer: number;
  explanation?: string;
}

interface QuizProps {
  questions: QuizQuestion[];
}

const Quiz = ({ questions }: QuizProps) => {
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [showExplanation, setShowExplanation] = useState(false);
  const [correctCount, setCorrectCount] = useState(0);
  const [isFinished, setIsFinished] = useState(false);

  if (!questions || questions.length === 0) return null;

  const question = questions[currentQuestion];

  // Проверяем, что вопрос существует и имеет правильную структуру
  if (!question || !question.options || !Array.isArray(question.options)) {
    console.error('Invalid question data:', question);
    return (
      <div className="text-red-500 p-4">
        Ошибка загрузки вопроса. Проверьте данные квиза.
      </div>
    );
  }

  const handleAnswer = (index: number) => {
    if (selectedAnswer !== null) return; // Уже ответили
    
    setSelectedAnswer(index);
    setShowExplanation(true);
    
    if (index === question.correctAnswer) {
      setCorrectCount(prev => prev + 1);
    }
  };

  const handleNext = () => {
    if (currentQuestion < questions.length - 1) {
      setCurrentQuestion(prev => prev + 1);
      setSelectedAnswer(null);
      setShowExplanation(false);
    } else {
      setIsFinished(true);
    }
  };

  const handleRestart = () => {
    setCurrentQuestion(0);
    setSelectedAnswer(null);
    setShowExplanation(false);
    setCorrectCount(0);
    setIsFinished(false);
  };

  if (isFinished) {
    const percentage = Math.round((correctCount / questions.length) * 100);
    
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5 }}
        className="glass rounded-[32px] p-8 shadow-2xl backdrop-blur-xl border border-white/20 mb-8 text-center"
      >
        <motion.div
          initial={{ scale: 0, rotate: -180 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          className="w-20 h-20 mx-auto mb-6 rounded-full bg-gradient-to-br from-primary/20 to-secondary/20 flex items-center justify-center"
        >
          <Trophy className="w-10 h-10 text-primary" />
        </motion.div>
        
        <h3 className="text-3xl font-bold text-gray-800 mb-4">Тест завершен!</h3>
        <div className="mb-6">
          <p className="text-5xl font-bold text-primary mb-2">{percentage}%</p>
          <p className="text-gray-600">
            Правильных ответов: {correctCount} из {questions.length}
          </p>
        </div>
        
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={handleRestart}
          className="px-6 py-3 bg-gradient-to-r from-primary to-primary-dark text-white rounded-2xl font-medium shadow-lg hover:shadow-xl transition-all duration-300 flex items-center gap-2 mx-auto"
          style={{ outline: 'none' }}
        >
          <RotateCcw className="w-5 h-5" />
          Пройти еще раз
        </motion.button>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="glass rounded-[32px] p-6 shadow-2xl backdrop-blur-xl border border-white/20 mb-8"
    >
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-xl font-bold text-gray-800">Проверьте свои знания</h3>
        <span className="text-sm text-gray-600">
          Вопрос {currentQuestion + 1} / {questions.length}
        </span>
      </div>

      {/* Progress bar */}
      <div className="mb-6 h-2 bg-gray-200 rounded-full overflow-hidden">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${((currentQuestion + 1) / questions.length) * 100}%` }}
          transition={{ duration: 0.5 }}
          className="h-full bg-gradient-to-r from-primary to-secondary"
        />
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={currentQuestion}
          initial={{ opacity: 0, x: 50 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -50 }}
          transition={{ duration: 0.4 }}
        >
          {/* Question */}
          <h4 className="text-lg font-semibold text-gray-800 mb-6">
            {question.question}
          </h4>

          {/* Options */}
          <div className="space-y-3 mb-6">
            {question.options.map((option, index) => {
              const isSelected = selectedAnswer === index;
              const isCorrect = index === question.correctAnswer;
              const showResult = selectedAnswer !== null;

              let bgColor = 'glass hover:bg-white/10';
              if (showResult) {
                if (isSelected && isCorrect) bgColor = 'bg-green-50 border-green-300';
                else if (isSelected && !isCorrect) bgColor = 'bg-red-50 border-red-300';
                else if (isCorrect) bgColor = 'bg-green-50 border-green-300';
              }

              return (
                <motion.button
                  key={index}
                  whileHover={!showResult ? { scale: 1.02, x: 5 } : {}}
                  whileTap={!showResult ? { scale: 0.98 } : {}}
                  onClick={() => handleAnswer(index)}
                  disabled={showResult}
                  className={`w-full text-left p-4 rounded-2xl border transition-all duration-300 ${bgColor} ${
                    showResult ? 'cursor-default' : 'cursor-pointer'
                  }`}
                  style={{ outline: 'none' }}
                >
                  <div className="flex items-center gap-3">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm ${
                      showResult && isCorrect 
                        ? 'bg-green-100 text-green-600'
                        : showResult && isSelected
                        ? 'bg-red-100 text-red-600'
                        : 'bg-primary/10 text-primary'
                    }`}>
                      {String.fromCharCode(65 + index)}
                    </div>
                    <span className="text-gray-700">{option}</span>
                    
                    {showResult && (
                      <div className="ml-auto">
                        {isCorrect ? (
                          <CheckCircle2 className="w-5 h-5 text-green-600" />
                        ) : isSelected ? (
                          <XCircle className="w-5 h-5 text-red-600" />
                        ) : null}
                      </div>
                    )}
                  </div>
                </motion.button>
              );
            })}
          </div>

          {/* Explanation */}
          <AnimatePresence>
            {showExplanation && question.explanation && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.4 }}
                className={`mb-6 p-4 rounded-2xl ${
                  selectedAnswer === question.correctAnswer
                    ? 'bg-green-50 border border-green-200'
                    : 'bg-red-50 border border-red-200'
                }`}
              >
                <p className={`text-sm font-medium mb-2 ${
                  selectedAnswer === question.correctAnswer ? 'text-green-700' : 'text-red-700'
                }`}>
                  {selectedAnswer === question.correctAnswer ? '✓ Правильно!' : '✗ Неправильно'}
                </p>
                <p className="text-sm text-gray-700 leading-relaxed">
                  {question.explanation}
                </p>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Next Button */}
          {selectedAnswer !== null && (
            <motion.button
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={handleNext}
              className="w-full py-3 bg-gradient-to-r from-primary to-primary-dark text-white rounded-2xl font-medium shadow-lg hover:shadow-xl transition-all duration-300"
              style={{ outline: 'none' }}
            >
              {currentQuestion < questions.length - 1 ? 'Следующий вопрос' : 'Завершить тест'}
            </motion.button>
          )}
        </motion.div>
      </AnimatePresence>
    </motion.div>
  );
};

export default Quiz;
