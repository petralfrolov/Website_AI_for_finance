import { motion } from 'framer-motion';
import { useAuth } from '../contexts/AuthContext';
import { User, Mail, Calendar, Award, LogOut, TrendingUp } from 'lucide-react';
import Header from '../components/Header';
import Navigation from '../components/Navigation';
import TelegramConnect from '../components/TelegramConnect';
import { useNavigate } from 'react-router-dom';

const ProfilePage = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  if (!user) return null;

  const completedCount = user.progress?.completed_lessons?.length || 0;
  const totalPoints = user.progress?.total_points || 0;

  return (
    <div className="min-h-screen relative overflow-hidden pb-24">
      {/* Header */}
      <Header />

      {/* Background */}
      <div className="fixed inset-0 -z-10">
        <div className="absolute -top-1/2 -left-1/2 w-full h-full bg-gradient-to-br from-primary/3 to-transparent rounded-full blur-3xl" />
        <div className="absolute -bottom-1/2 -right-1/2 w-full h-full bg-gradient-to-tl from-secondary/3 to-transparent rounded-full blur-3xl" />
      </div>

      <div className="max-w-4xl mx-auto px-6 pt-32">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <h1 className="text-4xl font-bold text-gradient mb-8">Профиль</h1>

          {/* User Info Card */}
          <div className="glass rounded-[40px] p-8 shadow-2xl backdrop-blur-xl border border-white/20 mb-6">
            <div className="flex items-start justify-between mb-6">
              <div className="flex items-center gap-4">
                <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-primary/20 to-secondary/20 flex items-center justify-center">
                  <User className="w-10 h-10 text-primary" />
                </div>
                <div>
                  <h2 className="text-2xl font-bold text-gray-800">
                    {user.full_name || user.username}
                  </h2>
                  <p className="text-gray-600">@{user.username}</p>
                </div>
              </div>

              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={handleLogout}
                className="px-4 py-2 glass rounded-2xl text-sm font-medium hover:bg-red-50 hover:text-red-600 transition-all duration-300 flex items-center gap-2"
                style={{ outline: 'none' }}
              >
                <LogOut className="w-4 h-4" />
                Выйти
              </motion.button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="flex items-center gap-3 p-4 rounded-2xl bg-white/5">
                <Mail className="w-5 h-5 text-primary" />
                <div>
                  <p className="text-xs text-gray-500">Email</p>
                  <p className="text-sm font-medium text-gray-700">{user.email}</p>
                </div>
              </div>

              <div className="flex items-center gap-3 p-4 rounded-2xl bg-white/5">
                <Calendar className="w-5 h-5 text-primary" />
                <div>
                  <p className="text-xs text-gray-500">Зарегистрирован</p>
                  <p className="text-sm font-medium text-gray-700">
                    {new Date(user.created_at).toLocaleDateString('ru-RU')}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Progress Card */}
          <div className="glass rounded-[40px] p-8 shadow-2xl backdrop-blur-xl border border-white/20 mb-6">
            <h3 className="text-xl font-bold text-gray-800 mb-6">Прогресс обучения</h3>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <motion.div
                whileHover={{ scale: 1.02 }}
                className="p-6 rounded-2xl bg-gradient-to-br from-primary/10 to-secondary/10 text-center"
              >
                <Award className="w-8 h-8 text-primary mx-auto mb-3" />
                <p className="text-3xl font-bold text-primary mb-1">{completedCount}</p>
                <p className="text-sm text-gray-600">Пройдено уроков</p>
              </motion.div>

              <motion.div
                whileHover={{ scale: 1.02 }}
                className="p-6 rounded-2xl bg-gradient-to-br from-primary/10 to-secondary/10 text-center"
              >
                <TrendingUp className="w-8 h-8 text-primary mx-auto mb-3" />
                <p className="text-3xl font-bold text-primary mb-1">{totalPoints}</p>
                <p className="text-sm text-gray-600">Баллов заработано</p>
              </motion.div>

              <motion.div
                whileHover={{ scale: 1.02 }}
                className="p-6 rounded-2xl bg-gradient-to-br from-primary/10 to-secondary/10 text-center"
              >
                <User className="w-8 h-8 text-primary mx-auto mb-3" />
                <p className="text-3xl font-bold text-primary mb-1">
                  {user.progress?.current_lesson_id || 1}
                </p>
                <p className="text-sm text-gray-600">Текущий урок</p>
              </motion.div>
            </div>
          </div>

          {/* Continue Learning Button */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="mb-6"
          >
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => navigate('/courses')}
              className="w-full py-4 bg-gradient-to-r from-primary to-primary-dark text-white rounded-2xl font-medium shadow-lg hover:shadow-xl transition-all duration-300 text-lg"
              style={{ outline: 'none' }}
            >
              Продолжить обучение
            </motion.button>
          </motion.div>

          {/* Telegram Connect */}
          <TelegramConnect />
        </motion.div>
      </div>

      {/* Bottom elements */}
      <Navigation />
    </div>
  );
};

export default ProfilePage;
