import { motion } from 'framer-motion';
import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { MessageCircle, Link2, CheckCircle, AlertCircle, ExternalLink } from 'lucide-react';

interface TelegramStatus {
  connected: boolean;
  telegram_username?: string;
  connected_at?: string;
}

interface TelegramLink {
  token: string;
  bot_link: string;
  expires_at: string;
}

const TelegramConnect = () => {
  const { user, token } = useAuth();
  const [status, setStatus] = useState<TelegramStatus | null>(null);
  const [generatedLink, setGeneratedLink] = useState<TelegramLink | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  // Загружаем статус подключения
  useEffect(() => {
    if (user && token) {
      fetchStatus();
    }
  }, [user, token]);

  const fetchStatus = async () => {
    try {
      const response = await fetch('/api/telegram/status', {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (response.ok) {
        const data = await response.json();
        setStatus(data);
      }
    } catch (error) {
      console.error('Error fetching Telegram status:', error);
    }
  };

  const generateLink = async () => {
    setIsLoading(true);
    setError('');

    try {
      const response = await fetch('/api/telegram/generate-link', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({
          // bot_username: 'vg_finance_bot' // раскомментируйте и замените на ваш username
          // Если не указывать, будет использоваться настройка из backend
        }),
      });

      if (response.ok) {
        const data = await response.json();
        setGeneratedLink(data);
      } else {
        const errorData = await response.json();
        setError(errorData.detail || 'Ошибка генерации ссылки');
      }
    } catch (error) {
      setError('Ошибка соединения с сервером');
      console.error('Error generating Telegram link:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const copyToClipboard = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      // Можно добавить уведомление об успешном копировании
    } catch (error) {
      console.error('Error copying to clipboard:', error);
    }
  };

  if (!user) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="glass rounded-[40px] p-6 shadow-2xl backdrop-blur-xl border border-white/20"
    >
      <div className="flex items-center gap-3 mb-4">
        <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-blue-500/20 to-blue-600/20 flex items-center justify-center">
          <MessageCircle className="w-6 h-6 text-blue-500" />
        </div>
        <div>
          <h3 className="text-xl font-bold text-gray-800">Telegram бот</h3>
          <p className="text-sm text-gray-600">Следите за своими финансами с помощью нашего бесплатного чат-бота</p>
        </div>
      </div>

      {/* Статус подключения */}
      {status && (
        <div className="mb-4">
          {status.connected ? (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="flex items-center gap-2 p-3 rounded-2xl bg-green-50 border border-green-200"
            >
              <CheckCircle className="w-5 h-5 text-green-600" />
              <div className="flex-1">
                <p className="text-sm font-medium text-green-800">
                  Подключено к @{status.telegram_username}
                </p>
                <p className="text-xs text-green-600">
                  {status.connected_at ? new Date(status.connected_at).toLocaleDateString('ru-RU') : ''}
                </p>
              </div>
            </motion.div>
          ) : (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="flex items-center gap-2 p-3 rounded-2xl bg-gray-50 border border-gray-200"
            >
              <AlertCircle className="w-5 h-5 text-gray-500" />
              <div className="flex-1">
                <p className="text-sm font-medium text-gray-700">
                  Telegram не подключен
                </p>
                <p className="text-xs text-gray-500">
                </p>
              </div>
            </motion.div>
          )}
        </div>
      )}

      {/* Генерация ссылки */}
      {!status?.connected && (
        <div className="space-y-4">
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={generateLink}
            disabled={isLoading}
            className={`w-full py-3 rounded-2xl font-medium shadow-lg transition-all duration-300 flex items-center justify-center gap-2 ${
              isLoading
                ? 'bg-gray-300 cursor-not-allowed'
                : 'bg-gradient-to-r from-blue-500 to-blue-600 text-white hover:shadow-xl'
            }`}
            style={{ outline: 'none' }}
          >
            {isLoading ? (
              <>
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                <span>Генерация ссылки...</span>
              </>
            ) : (
              <>
                <Link2 className="w-5 h-5" />
                <span>Подключить Telegram</span>
              </>
            )}
          </motion.button>

          {error && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="p-3 rounded-2xl bg-red-50 border border-red-200"
            >
              <p className="text-sm text-red-600 text-center">{error}</p>
            </motion.div>
          )}
        </div>
      )}

      {/* Сгенерированная ссылка */}
      {generatedLink && !status?.connected && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-4 p-4 rounded-2xl bg-blue-50 border border-blue-200"
        >
          <div className="flex items-center gap-2 mb-2">
            <ExternalLink className="w-4 h-4 text-blue-600" />
            <p className="text-sm font-medium text-blue-800">
              Ссылка на бота (действительна 24 часа)
            </p>
          </div>

          <div className="space-y-2">
            <div className="flex gap-2">
              <input
                type="text"
                value={generatedLink.bot_link}
                readOnly
                className="flex-1 px-3 py-2 text-sm rounded-lg bg-white border border-blue-300 text-gray-700"
              />
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => copyToClipboard(generatedLink.bot_link)}
                className="px-3 py-2 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700 transition-colors"
                style={{ outline: 'none' }}
              >
                Копировать
              </motion.button>
            </div>

            <div className="flex items-center justify-between text-xs text-gray-600">
              <span>Истекает: {new Date(generatedLink.expires_at).toLocaleString('ru-RU')}</span>
              <a
                href={generatedLink.bot_link}
                target="_blank"
                rel="noopener noreferrer"
                className="text-blue-600 hover:text-blue-800 font-medium"
              >
                Открыть в Telegram →
              </a>
            </div>
          </div>
        </motion.div>
      )}
    </motion.div>
  );
};

export default TelegramConnect;
