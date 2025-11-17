import { motion, AnimatePresence } from 'framer-motion';
import { Check, Lock, Play, ChevronRight } from 'lucide-react';
import { useState } from 'react';

interface Lesson {
  id: number;
  title: string;
  duration: string;
  completed: boolean;
  locked: boolean;
}

interface Module {
  id: number;
  title: string;
  description: string;
  lessons: Lesson[];
}

interface CourseSidebarProps {
  modules: Module[];
  currentLessonId: number;
  onLessonClick: (lessonId: number) => void;
}

const CourseSidebar = ({ modules, currentLessonId, onLessonClick }: CourseSidebarProps) => {
  const [expandedModules, setExpandedModules] = useState<number[]>([1]); // Первый модуль открыт по умолчанию

  const toggleModule = (moduleId: number) => {
    setExpandedModules(prev => 
      prev.includes(moduleId) 
        ? prev.filter(id => id !== moduleId)
        : [...prev, moduleId]
    );
  };

  const isModuleExpanded = (moduleId: number) => expandedModules.includes(moduleId);

  return (
    <motion.div
      initial={{ opacity: 0, x: -50 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.8, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
      className="fixed left-0 top-24 bottom-24 w-80 glass backdrop-blur-xl border-r border-white/20 overflow-y-auto"
    >
      <div className="p-6">
        <motion.h3
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.3, ease: [0.16, 1, 0.3, 1] }}
          className="text-xl font-bold text-gray-800 mb-4"
        >
          Содержание курса
        </motion.h3>
        
        <div className="space-y-3">
          {modules.map((module, moduleIndex) => {
            const isExpanded = isModuleExpanded(module.id);
            const completedLessons = module.lessons.filter(l => l.completed).length;
            const totalLessons = module.lessons.length;
            
            return (
              <motion.div
                key={module.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ 
                  delay: 0.4 + moduleIndex * 0.1,
                  duration: 0.6,
                  ease: [0.16, 1, 0.3, 1]
                }}
                className="glass rounded-2xl overflow-hidden border border-white/20"
              >
                {/* Module Header */}
                <motion.button
                  onClick={() => toggleModule(module.id)}
                  whileHover={{ backgroundColor: 'rgba(255, 255, 255, 0.1)' }}
                  className="w-full p-4 text-left transition-all duration-300"
                  style={{ outline: 'none' }}
                >
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <motion.div
                        animate={{ rotate: isExpanded ? 90 : 0 }}
                        transition={{ duration: 0.3 }}
                      >
                        <ChevronRight className="w-5 h-5 text-primary" />
                      </motion.div>
                      <h4 className="font-bold text-gray-800">
                        Модуль {module.id}
                      </h4>
                    </div>
                    <span className="text-xs text-gray-500">
                      {completedLessons}/{totalLessons}
                    </span>
                  </div>
                  
                  <p className="text-sm text-gray-600 ml-7">{module.title}</p>
                  
                  {/* Progress bar */}
                  <div className="mt-3 ml-7">
                    <div className="h-1 bg-gray-200 rounded-full overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${(completedLessons / totalLessons) * 100}%` }}
                        transition={{ duration: 0.5 }}
                        className="h-full bg-gradient-to-r from-primary to-secondary"
                      />
                    </div>
                  </div>
                </motion.button>

                {/* Module Lessons */}
                <AnimatePresence>
                  {isExpanded && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
                      className="overflow-hidden"
                    >
                      <div className="px-4 pb-4 space-y-2">
                        {module.lessons.map((lesson, lessonIndex) => {
                          const isCurrent = lesson.id === currentLessonId;
                          
                          return (
                            <motion.button
                              key={lesson.id}
                              initial={{ opacity: 0, x: -10 }}
                              animate={{ opacity: 1, x: 0 }}
                              transition={{ 
                                delay: lessonIndex * 0.05,
                                duration: 0.4
                              }}
                              whileHover={{ 
                                scale: lesson.locked ? 1 : 1.02, 
                                x: lesson.locked ? 0 : 5,
                                transition: { duration: 0.3 }
                              }}
                              onClick={() => {
                                if (!lesson.locked) {
                                  onLessonClick(lesson.id);
                                }
                              }}
                              disabled={lesson.locked}
                              className={`w-full text-left p-3 rounded-xl transition-all duration-300 ${
                                isCurrent 
                                  ? 'bg-gradient-to-r from-primary/10 to-secondary/10 ring-1 ring-primary/50' 
                                  : lesson.locked
                                  ? 'opacity-50 cursor-not-allowed'
                                  : 'hover:bg-white/10'
                              }`}
                              style={{ outline: 'none' }}
                            >
                              <div className="flex items-start gap-3">
                                {/* Icon */}
                                <div className={`flex-shrink-0 w-7 h-7 rounded-full flex items-center justify-center ${
                                  lesson.completed 
                                    ? 'bg-primary/20' 
                                    : isCurrent
                                    ? 'bg-primary/30'
                                    : lesson.locked
                                    ? 'bg-gray-200'
                                    : 'bg-primary/10'
                                }`}>
                                  {lesson.completed ? (
                                    <Check className="w-4 h-4 text-primary" />
                                  ) : isCurrent ? (
                                    <Play className="w-3 h-3 text-primary" />
                                  ) : lesson.locked ? (
                                    <Lock className="w-3 h-3 text-gray-400" />
                                  ) : (
                                    <span className="text-xs font-bold text-primary">{lesson.id}</span>
                                  )}
                                </div>
                                
                                {/* Content */}
                                <div className="flex-1 min-w-0">
                                  <h5 className={`text-sm font-semibold mb-1 ${
                                    isCurrent ? 'text-primary' : lesson.locked ? 'text-gray-400' : 'text-gray-700'
                                  }`}>
                                    {lesson.title}
                                  </h5>
                                  <p className={`text-xs ${
                                    lesson.locked ? 'text-gray-400' : 'text-gray-500'
                                  }`}>
                                    {lesson.duration}
                                  </p>
                                </div>
                              </div>
                            </motion.button>
                          );
                        })}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            );
          })}
        </div>
      </div>
    </motion.div>
  );
};

export default CourseSidebar;