import { motion } from 'framer-motion';
import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import Header from '../components/Header';
import { UserPlus, Eye, EyeOff, Loader2 } from 'lucide-react';

const RegisterPage = () => {
  const [email, setEmail] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    // Валидация
    if (password !== confirmPassword) {
      setError('Пароли не совпадают');
      return;
    }

    if (password.length < 8) {
      setError('Пароль должен быть минимум 8 символов');
      return;
    }

    // Проверка сложности пароля
    if (!/(?=.*[a-z])/.test(password)) {
      setError('Пароль должен содержать хотя бы одну строчную букву');
      return;
    }
    if (!/(?=.*[A-Z])/.test(password)) {
      setError('Пароль должен содержать хотя бы одну заглавную букву');
      return;
    }
    if (!/(?=.*\d)/.test(password)) {
      setError('Пароль должен содержать хотя бы одну цифру');
      return;
    }
    if (!/(?=.*[!@#$%^&*(),.?":{}|<>])/.test(password)) {
      setError('Пароль должен содержать хотя бы один специальный символ');
      return;
    }

    setIsLoading(true);

    try {
      await register(email, username, password, fullName);
      navigate('/courses'); // Перенаправляем на курсы после регистрации
    } catch (err: any) {
      console.error('Registration error:', err);

      // Обработка ошибок валидации от сервера
      if (err.response?.status === 422 && err.response?.data?.detail) {
        const validationErrors = err.response.data.detail;
        if (Array.isArray(validationErrors)) {
          // Берем первое сообщение об ошибке
          const firstError = validationErrors[0];
          if (firstError?.msg) {
            setError(firstError.msg);
          } else if (firstError?.message) {
            setError(firstError.message);
          } else {
            setError('Ошибка валидации данных');
          }
        } else {
          setError(validationErrors || 'Ошибка валидации данных');
        }
      } else {
        setError(err.message || 'Ошибка регистрации');
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen relative overflow-hidden">
      {/* Header */}
      <Header />

      {/* Background */}
      <div className="fixed inset-0 -z-10">
        <div className="absolute -top-1/2 -left-1/2 w-full h-full bg-gradient-to-br from-primary/3 to-transparent rounded-full blur-3xl" />
        <div className="absolute -bottom-1/2 -right-1/2 w-full h-full bg-gradient-to-tl from-secondary/3 to-transparent rounded-full blur-3xl" />
      </div>

      <div className="flex items-center justify-center pt-32">
        <motion.div
        initial={{ opacity: 0, y: 50, scale: 0.9 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
        className="w-full max-w-md mx-4"
      >
        <div className="glass rounded-[40px] p-8 shadow-2xl backdrop-blur-xl border border-white/20">
          {/* Header */}
          <div className="text-center mb-8">
            <motion.div
              initial={{ scale: 0, rotate: -180 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
              className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-gradient-to-br from-primary/20 to-secondary/20 flex items-center justify-center"
            >
              <UserPlus className="w-8 h-8 text-primary" />
            </motion.div>
            <h1 className="text-3xl font-bold text-gradient mb-2">
              Регистрация
            </h1>
            <p className="text-gray-600">
              Создайте аккаунт для доступа к курсам
            </p>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Email
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                placeholder="your@email.com"
                className="w-full px-4 py-3 rounded-2xl glass border border-white/20 focus:border-primary/50 transition-all duration-300 text-gray-700 placeholder-gray-400"
                style={{ outline: 'none' }}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Имя пользователя
              </label>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
                placeholder="username"
                className="w-full px-4 py-3 rounded-2xl glass border border-white/20 focus:border-primary/50 transition-all duration-300 text-gray-700 placeholder-gray-400"
                style={{ outline: 'none' }}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Полное имя (опционально)
              </label>
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Иван Иванов"
                className="w-full px-4 py-3 rounded-2xl glass border border-white/20 focus:border-primary/50 transition-all duration-300 text-gray-700 placeholder-gray-400"
                style={{ outline: 'none' }}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Пароль
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  minLength={8}
                  placeholder="••••••••"
                  className="w-full px-4 py-3 pr-12 rounded-2xl glass border border-white/20 focus:border-primary/50 transition-all duration-300 text-gray-700 placeholder-gray-400"
                  style={{ outline: 'none' }}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-2 hover:bg-white/10 rounded-lg transition-colors"
                  style={{ outline: 'none' }}
                >
                  {showPassword ? (
                    <EyeOff className="w-5 h-5 text-gray-500" />
                  ) : (
                    <Eye className="w-5 h-5 text-gray-500" />
                  )}
                </button>
              </div>
              <p className="text-xs text-gray-500 mt-2">
                Минимум 8 символов, должен содержать заглавные и строчные буквы, цифры и специальные символы
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Подтвердите пароль
              </label>
              <input
                type={showPassword ? 'text' : 'password'}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
                minLength={6}
                placeholder="••••••••"
                className="w-full px-4 py-3 rounded-2xl glass border border-white/20 focus:border-primary/50 transition-all duration-300 text-gray-700 placeholder-gray-400"
                style={{ outline: 'none' }}
              />
            </div>

            {error && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="p-3 rounded-2xl bg-red-50 border border-red-200"
              >
                <p className="text-sm text-red-600 text-center">{error}</p>
              </motion.div>
            )}

            <motion.button
              type="submit"
              disabled={isLoading}
              whileHover={{ scale: isLoading ? 1 : 1.02 }}
              whileTap={{ scale: isLoading ? 1 : 0.98 }}
              className={`w-full py-3 rounded-2xl font-medium shadow-lg transition-all duration-300 flex items-center justify-center gap-2 ${
                isLoading
                  ? 'bg-gray-300 cursor-not-allowed'
                  : 'bg-gradient-to-r from-primary to-primary-dark text-white hover:shadow-xl'
              }`}
              style={{ outline: 'none' }}
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  <span>Создание аккаунта...</span>
                </>
              ) : (
                'Зарегистрироваться'
              )}
            </motion.button>
          </form>

          {/* Login link */}
          <div className="mt-6 text-center">
            <p className="text-sm text-gray-600">
              Уже есть аккаунт?{' '}
              <Link to="/login" className="text-primary font-medium hover:underline">
                Войти
              </Link>
            </p>
          </div>

          {/* Home link */}
          <div className="mt-4 text-center">
            <Link to="/" className="text-xs text-gray-500 hover:text-primary transition-colors">
              ← На главную
            </Link>
          </div>
        </div>
      </motion.div>
      </div>
    </div>
  );
};

export default RegisterPage;
