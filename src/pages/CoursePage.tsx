import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import CourseProgress from '../components/CourseProgress';
import CourseSidebar from '../components/CourseSidebar';
import CourseContent from '../components/CourseContent';
import Navigation from '../components/Navigation';
import courseDataJson from '../data/courseData.json';

interface Lesson {
  id: number;
  title: string;
  duration: string;
  completed: boolean;
  locked: boolean;
  content: {
    title: string;
    markdown: string;
  };
  flashCards?: Array<{ term: string; definition: string }>;
  quiz?: Array<{
    id: number;
    question: string;
    options: string[];
    correctAnswer: number;
    explanation?: string;
  }>;
}

interface Module {
  id: number;
  title: string;
  description: string;
  lessons: Lesson[];
}

interface CourseData {
  courseId: string;
  courseName: string;
  totalProgress: number;
  modules: Module[];
}

const CoursePage = () => {
  const { user, updateProgress } = useAuth();
  const [courseData] = useState<CourseData>(courseDataJson as CourseData);
  const [currentLessonId, setCurrentLessonId] = useState(() => {
    // Инициализируем из localStorage или user progress, если есть
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      try {
        const userData = JSON.parse(storedUser);
        return userData.progress?.current_lesson_id || 1;
      } catch (e) {
        return 1;
      }
    }
    return 1;
  });
  const [currentLesson, setCurrentLesson] = useState<Lesson | null>(null);
  const [isInitialized, setIsInitialized] = useState(false);

  // Загружаем текущий урок из прогресса пользователя только при первой загрузке
  useEffect(() => {
    if (user?.progress?.current_lesson_id && !isInitialized) {
      setCurrentLessonId(user.progress.current_lesson_id);
      setIsInitialized(true);
    } else if (!user?.progress?.current_lesson_id && !isInitialized) {
      setIsInitialized(true);
    }
  }, [user, isInitialized]);

  // Находим текущий урок
  useEffect(() => {

    const lesson = courseData.modules
      .flatMap(m => m.lessons)
      .find(l => l.id === currentLessonId);

    if (lesson) {
      setCurrentLesson(lesson);
    } else {
    }
  }, [currentLessonId, courseData]);

  // Прокрутка вверх при смене урока
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [currentLessonId]);

  const handleLessonClick = (lessonId: number) => {

    // Проверяем, существует ли урок с таким id
    const lessonExists = courseData.modules
      .flatMap(m => m.lessons)
      .find(l => l.id === lessonId);


    if (!lessonExists) {
      console.error('Lesson with id', lessonId, 'not found!');
      return;
    }

    if (lessonExists.locked) {
      return;
    }

    setCurrentLessonId(lessonId);

    // Сохраняем текущий урок в прогресс
    if (user) {
      updateProgress({ current_lesson_id: lessonId });
    }
  };

  const handleCompleteLesson = (lessonId: number) => {
    if (user) {
      const completedLessons = user.progress?.completed_lessons || [];
      if (!completedLessons.includes(lessonId)) {
        updateProgress({
          completed_lessons: [...completedLessons, lessonId],
          total_points: (user.progress?.total_points || 0) + 10
        });
      }
    }
  };

  // Навигация между уроками
  const allLessons = courseData.modules.flatMap(m => m.lessons);
  const currentLessonIndex = allLessons.findIndex(l => l.id === currentLessonId);
  const hasPrevLesson = currentLessonIndex > 0;
  const hasNextLesson = currentLessonIndex < allLessons.length - 1;

  // Определение текущего модуля и позиции урока в модуле
  const currentModule = courseData.modules.find(m => m.lessons.some(l => l.id === currentLessonId));
  const currentLessonInModuleIndex = currentModule ? currentModule.lessons.findIndex(l => l.id === currentLessonId) : -1;
  const isLastLessonInModule = currentModule ? currentLessonInModuleIndex === currentModule.lessons.length - 1 : false;


  const handleNextLesson = () => {

    if (hasNextLesson) {
      const nextLessonId = allLessons[currentLessonIndex + 1].id;
      handleLessonClick(nextLessonId);
    } else {
    }
  };

  const handlePrevLesson = () => {

    if (hasPrevLesson) {
      const prevLessonId = allLessons[currentLessonIndex - 1].id;
      handleLessonClick(prevLessonId);
    } else {
    }
  };

  // Преобразуем данные для CourseSidebar с учетом прогресса пользователя
  const completedLessons = user?.progress?.completed_lessons || [];
  
  const sidebarModules = courseData.modules.map(module => ({
    id: module.id,
    title: module.title,
    description: module.description,
    lessons: module.lessons.map(lesson => ({
      id: lesson.id,
      title: lesson.title,
      duration: lesson.duration,
      completed: completedLessons.includes(lesson.id),
      locked: lesson.locked,
    }))
  }));

  return (
    <div className="min-h-screen relative overflow-hidden course-page">
      {/* Animated background gradients */}
      <div className="fixed inset-0 -z-10">
        <div className="absolute -top-1/2 -left-1/2 w-full h-full bg-gradient-to-br from-primary/3 to-transparent rounded-full blur-3xl" />
        <div className="absolute -bottom-1/2 -right-1/2 w-full h-full bg-gradient-to-tl from-secondary/3 to-transparent rounded-full blur-3xl" />
      </div>

      {/* Course Progress Bar */}
      <div className="pt-8">
        <CourseProgress
          progress={courseData.totalProgress}
          courseName={courseData.courseName}
        />

        {/* Course Sidebar */}
        <CourseSidebar
          modules={sidebarModules}
          currentLessonId={currentLessonId}
          onLessonClick={handleLessonClick}
        />

        {/* Course Content */}
        {currentLesson && (
          <CourseContent
          title={currentLesson.content.title}
          duration={currentLesson.duration}
          markdownContent={currentLesson.content.markdown || ''}
          flashCards={currentLesson.flashCards}
          quiz={currentLesson.quiz}
          onComplete={() => handleCompleteLesson(currentLessonId)}
          onNextLesson={handleNextLesson}
          onPrevLesson={handlePrevLesson}
          hasNextLesson={hasNextLesson}
          hasPrevLesson={hasPrevLesson}
          isLastLessonInModule={isLastLessonInModule}
        />
        )}
      </div>

      {/* Bottom elements */}
      <Navigation />
    </div>
  );
};

export default CoursePage;