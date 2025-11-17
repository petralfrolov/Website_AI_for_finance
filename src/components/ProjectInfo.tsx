import { motion } from 'framer-motion';
import { Sparkles, Target, Shield } from 'lucide-react';

const ProjectInfo = () => {
  const features = [
    {
      icon: Sparkles,
      title: 'Современные инструменты',
      description: 'Актуальные материалы и практические советы'
    },
    {
      icon: Target,
      title: 'Достижение целей',
      description: 'Персональные стратегии финансового роста'
    },
    {
      icon: Shield,
      title: 'Финансовая безопасность',
      description: 'Защита и приумножение капитала'
    }
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.4, duration: 0.6 }}
      className="max-w-6xl mx-auto px-6 py-6"
    >
      {/* Main info card */}
      <div className="glass rounded-[40px] p-8 md:p-10 shadow-2xl backdrop-blur-xl border border-white/20 mb-6">
        <h1 className="text-3xl md:text-4xl font-bold text-gradient mb-4">
          Мягкая экономия — финансовая грамотность для всех
        </h1>
        <p className="text-gray-700 text-base leading-relaxed mb-3">
          Добро пожаловать на портал финансовой грамотности — ваш проводник в мир разумного управления деньгами. 
          Мы создали платформу, которая поможет вам освоить основы финансовой грамотности, научиться эффективно управлять своими финансами 
          и принимать взвешенные инвестиционные решения.
        </p>
        <p className="text-gray-600 text-base leading-relaxed mb-3">
          Наша миссия — сделать финансовое образование доступным каждому. Независимо от вашего текущего уровня знаний, 
          вы найдете здесь полезные материалы: от базовых концепций бюджетирования до продвинутых стратегий инвестирования.
        </p>
        <p className="text-gray-600 text-base leading-relaxed">
          Присоединяйтесь к нашему сообществу и начните свой путь к финансовой независимости уже сегодня. 
          Изучайте актуальные статьи, проходите интерактивные курсы и применяйте полученные знания на практике.
        </p>
      </div>

      {/* Features grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {features.map((feature, index) => {
          const Icon = feature.icon;
          return (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6 + index * 0.1 }}
              whileHover={{ scale: 1.03, y: -5 }}
              className="glass rounded-3xl p-6 shadow-xl backdrop-blur-xl border border-white/20 group cursor-pointer"
            >
              <div className="flex items-start gap-4">
                <div className="flex-shrink-0 w-12 h-12 rounded-2xl bg-gradient-to-br from-primary/20 to-secondary/20 flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                  <Icon className="w-6 h-6 text-primary" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-gray-800 mb-2 group-hover:text-primary transition-colors">
                    {feature.title}
                  </h3>
                  <p className="text-sm text-gray-600 leading-relaxed">
                    {feature.description}
                  </p>
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>
    </motion.div>
  );
};

export default ProjectInfo;