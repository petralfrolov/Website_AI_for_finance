import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, X, Send, MessageCircle, Minimize2 } from 'lucide-react';
import { useState, useRef, useEffect } from 'react';

interface Message {
  id: number;
  type: 'user' | 'ai' | 'context';
  text: string;
  timestamp: Date;
}

interface AIHelperProps {
  isVisible: boolean;
  selectedText: string;
}

const AIHelper = ({ isVisible, selectedText }: AIHelperProps) => {
  const [isMinimized, setIsMinimized] = useState(false);
  const [isChatMode, setIsChatMode] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [inputText, setInputText] = useState('');
  const [currentSelectedText, setCurrentSelectedText] = useState('');
  const [previousSelectedText, setPreviousSelectedText] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Обновляем текущий выделенный текст при изменении
  useEffect(() => {
    if (selectedText && selectedText !== previousSelectedText) {
      setCurrentSelectedText(selectedText);
      setPreviousSelectedText(selectedText);
      setIsMinimized(false); // Разворачиваем при новом выделении
      setIsChatMode(false); // Возвращаемся к показу кнопок
    }
  }, [selectedText, previousSelectedText]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const sendMessage = async (question: string, context?: string, isUserMessage: boolean = true) => {
    if (!question.trim()) return;

    // Добавляем сообщение пользователя
    if (isUserMessage) {
      const userMessage: Message = {
        id: Date.now(),
        type: 'user',
        text: question,
        timestamp: new Date(),
      };
      setMessages(prev => [...prev, userMessage]);
    }

    setIsLoading(true);
    setError('');

    try {
      const requestBody: any = {
        question: question,
      };
      if (context) {
        requestBody.context = context;
      }

      const response = await fetch('/api/generate_answer', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestBody),
      });

      if (!response.ok) {
        throw new Error('Ошибка при получении ответа от сервера');
      }

      const data = await response.json();
      const aiResponse = data.answer || data.response || 'Ответ получен, но формат неизвестен';

      // Добавляем ответ AI
      const aiMessage: Message = {
        id: Date.now() + 1,
        type: 'ai',
        text: aiResponse,
        timestamp: new Date(),
      };
      setMessages(prev => [...prev, aiMessage]);
    } catch (err) {
      setError('Не удалось получить ответ. Проверьте, что сервер запущен на localhost:8001');
      console.error('Error:', err);
    } finally {
      setIsLoading(false);
      setInputText('');
    }
  };

  const handleExplain = () => {
    // Добавляем выделенный текст как контекст
    const contextMessage: Message = {
      id: Date.now(),
      type: 'context',
      text: currentSelectedText,
      timestamp: new Date(),
    };
    setMessages(prev => [...prev, contextMessage]);

    // Отправляем запрос на объяснение
    const question = "Объясни подробно";
    sendMessage(question, currentSelectedText, false);
    setIsChatMode(true);
  };

  const handleAsk = () => {
    // Добавляем выделенный текст как контекст
    if (currentSelectedText) {
      const contextMessage: Message = {
        id: Date.now(),
        type: 'context',
        text: currentSelectedText,
        timestamp: new Date(),
      };
      setMessages(prev => [...prev, contextMessage]);
    }
    setIsChatMode(true);
  };

  const handleSendInput = (e: React.FormEvent) => {
    e.preventDefault();
    if (inputText.trim()) {
      sendMessage(inputText, currentSelectedText || undefined);
    }
  };

  const handleMinimize = () => {
    setIsMinimized(true);
  };

  const handleMaximize = () => {
    setIsMinimized(false);
  };

  const handleCloseCompletely = () => {
    setIsMinimized(true);
  };

  // Показываем иконку чата если свернуто ИЛИ если есть история и окно не видимо
  const shouldShowIcon = isMinimized;

  return (
    <>
      {/* Minimized chat icon */}
      <AnimatePresence>
        {shouldShowIcon && (
          <motion.button
            initial={{ opacity: 0, scale: 0, y: 100 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0, y: 100 }}
            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            onClick={handleMaximize}
            className="fixed right-8 bottom-32 z-50 w-16 h-16 rounded-full bg-gradient-to-br from-primary to-primary-dark shadow-2xl flex items-center justify-center group hover:scale-110 transition-transform duration-300"
            style={{ outline: 'none' }}
          >
            <MessageCircle className="w-7 h-7 text-white" />
            {messages.length > 0 && (
              <motion.div
                animate={{ scale: [1, 1.2, 1] }}
                transition={{ duration: 2, repeat: Infinity }}
                className="absolute -top-1 -right-1 w-5 h-5 bg-secondary rounded-full border-2 border-white flex items-center justify-center"
              >
                <span className="text-xs text-white font-bold">{messages.length}</span>
              </motion.div>
            )}
          </motion.button>
        )}
      </AnimatePresence>

      {/* Main chat window */}
      <AnimatePresence>
        {isVisible && !isMinimized && (
          <motion.div
            initial={{ opacity: 0, x: 100, scale: 0.8 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: 100, scale: 0.8 }}
            transition={{ 
              duration: 0.6, 
              ease: [0.16, 1, 0.3, 1],
              opacity: { duration: 0.4 }
            }}
            className="fixed right-8 top-32 w-96 max-h-[calc(100vh-200px)] z-50 flex flex-col"
          >
            <div className="glass rounded-[32px] shadow-2xl backdrop-blur-xl border border-white/20 overflow-hidden flex flex-col h-full">
              {/* Header */}
              <div className="flex items-center justify-between p-6 border-b border-white/10 flex-shrink-0">
                <div className="flex items-center gap-3">
                  <motion.div
                    animate={{ 
                      rotate: [0, 360],
                      scale: [1, 1.1, 1]
                    }}
                    transition={{
                      rotate: { duration: 3, repeat: Infinity, ease: 'linear' },
                      scale: { duration: 2, repeat: Infinity, ease: 'easeInOut' }
                    }}
                    className="w-10 h-10 rounded-2xl bg-gradient-to-br from-primary/20 to-secondary/20 flex items-center justify-center"
                  >
                    <Sparkles className="w-5 h-5 text-primary" />
                  </motion.div>
                  <h3 className="font-bold text-gray-800">AI Помощник</h3>
                </div>
                
                <div className="flex items-center gap-2">
                  <motion.button
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                    onClick={handleMinimize}
                    className="w-8 h-8 rounded-full glass-hover flex items-center justify-center transition-all duration-300"
                    style={{ outline: 'none' }}
                  >
                    <Minimize2 className="w-4 h-4 text-gray-600" />
                  </motion.button>
                  
                  <motion.button
                    whileHover={{ scale: 1.1, rotate: 90 }}
                    whileTap={{ scale: 0.9 }}
                    onClick={handleCloseCompletely}
                    className="w-8 h-8 rounded-full glass-hover flex items-center justify-center transition-all duration-300"
                    style={{ outline: 'none' }}
                  >
                    <X className="w-4 h-4 text-gray-600" />
                  </motion.button>
                </div>
              </div>

              {/* Initial state - show selected text and buttons */}
              {!isChatMode && currentSelectedText && (
                <div className="p-6 space-y-4">
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2, duration: 0.5 }}
                    className="p-4 rounded-2xl bg-gradient-to-br from-primary/5 to-secondary/5 border border-primary/10"
                  >
                    <p className="text-sm text-gray-600 mb-1 font-medium">Выделенный текст:</p>
                    <p className="text-sm text-gray-800 italic line-clamp-4">{currentSelectedText}</p>
                  </motion.div>

                  <div className="flex gap-3">
                    <motion.button
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.3, duration: 0.5 }}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={handleExplain}
                      disabled={isLoading}
                      className="flex-1 py-3 rounded-2xl font-medium shadow-lg transition-all duration-300 bg-gradient-to-r from-primary to-primary-dark text-white hover:shadow-xl"
                      style={{ outline: 'none' }}
                    >
                      Объяснить
                    </motion.button>

                    <motion.button
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.4, duration: 0.5 }}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={handleAsk}
                      className="flex-1 py-3 rounded-2xl font-medium shadow-lg transition-all duration-300 glass border border-primary/20 text-primary hover:bg-primary/5"
                      style={{ outline: 'none' }}
                    >
                      Спросить
                    </motion.button>
                  </div>
                </div>
              )}

              {/* Chat mode - messages */}
              {isChatMode && (
                <>
                  <div className="flex-1 overflow-y-auto p-6 space-y-4">
                    {messages.map((message) => (
                      <motion.div
                        key={message.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.5 }}
                        className={`flex ${message.type === 'user' ? 'justify-end' : 'justify-start'}`}
                      >
                        {message.type === 'context' ? (
                          // Выделенный текст как контекст
                          <div className="max-w-[85%] rounded-2xl p-3 bg-gradient-to-br from-primary/5 to-secondary/5 border border-primary/10">
                            <p className="text-xs text-gray-500 mb-1 font-medium">Выделенный фрагмент:</p>
                            <p className="text-xs text-gray-700 italic line-clamp-3">
                              "{message.text}"
                            </p>
                          </div>
                        ) : (
                          <div
                            className={`max-w-[85%] rounded-2xl p-4 ${
                              message.type === 'user'
                                ? 'bg-gradient-to-r from-primary to-primary-dark text-white'
                                : 'glass border border-white/20'
                            }`}
                          >
                            <p className={`text-sm leading-relaxed whitespace-pre-wrap ${
                              message.type === 'user' ? 'text-white' : 'text-gray-700'
                            }`}>
                              {message.text}
                            </p>
                          </div>
                        )}
                      </motion.div>
                    ))}

                    {isLoading && (
                      <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="flex justify-start"
                      >
                        <div className="glass rounded-2xl p-4 border border-white/20">
                          <div className="flex items-center gap-2">
                            <motion.div
                              animate={{ rotate: 360 }}
                              transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                            >
                              <Sparkles className="w-4 h-4 text-primary" />
                            </motion.div>
                            <p className="text-sm text-gray-600">Думаю...</p>
                          </div>
                        </div>
                      </motion.div>
                    )}

                    {error && (
                      <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="p-4 rounded-2xl bg-red-50 border border-red-200"
                      >
                        <p className="text-sm text-red-600">{error}</p>
                      </motion.div>
                    )}

                    <div ref={messagesEndRef} />
                  </div>

                  {/* Input field */}
                  <form onSubmit={handleSendInput} className="p-6 pt-0 flex-shrink-0">
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={inputText}
                        onChange={(e) => setInputText(e.target.value)}
                        placeholder="Задайте вопрос..."
                        disabled={isLoading}
                        className="flex-1 px-4 py-3 rounded-2xl glass border border-white/20 focus:border-primary/50 transition-all duration-300 text-gray-700 placeholder-gray-400"
                        style={{ outline: 'none' }}
                      />
                      <motion.button
                        type="submit"
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        disabled={isLoading || !inputText.trim()}
                        className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-all duration-300 ${
                          isLoading || !inputText.trim()
                            ? 'bg-gray-300 cursor-not-allowed'
                            : 'bg-gradient-to-r from-primary to-primary-dark hover:shadow-lg'
                        }`}
                        style={{ outline: 'none' }}
                      >
                        <Send className="w-5 h-5 text-white" />
                      </motion.button>
                    </div>
                  </form>
                </>
              )}

              {/* Animated particles */}
              <div className="absolute inset-0 pointer-events-none overflow-hidden rounded-[32px]">
                {[...Array(5)].map((_, i) => (
                  <motion.div
                    key={i}
                    animate={{
                      y: [-20, -80],
                      x: [(i % 2 === 0 ? 10 : -10), (i % 2 === 0 ? 30 : -30)],
                      opacity: [0, 0.6, 0],
                    }}
                    transition={{
                      duration: 3 + i * 0.5,
                      repeat: Infinity,
                      delay: i * 0.4,
                      ease: 'easeOut'
                    }}
                    className="absolute bottom-4 w-2 h-2 bg-primary/40 rounded-full blur-sm"
                    style={{ left: `${20 + i * 15}%` }}
                  />
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default AIHelper;