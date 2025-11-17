import { motion } from 'framer-motion';
import { Plus, Trash2, Download, Upload, Home, Bold, Italic, List, ListOrdered, Quote, Code } from 'lucide-react';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

interface Lesson {
  id: number;
  title: string;
  duration: string;
  completed: boolean;
  locked: boolean;
  content: {
    title: string;
    markdown: string; // Заменяем paragraphs на markdown для поддержки форматирования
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

interface CourseEditorProps {
  courseData: any;
  onSave?: (data: any) => void;
}

const CourseEditor = ({ courseData, onSave: _onSave }: CourseEditorProps) => {
  const [editData, setEditData] = useState(courseData);
  const [editingLesson, setEditingLesson] = useState<number | null>(null);
  const [editingFlashCards, setEditingFlashCards] = useState<number | null>(null);
  const [editingQuiz, setEditingQuiz] = useState<number | null>(null);
  const [validationErrors, setValidationErrors] = useState<string[]>([]);
  const [showAddLessonModal, setShowAddLessonModal] = useState(false);
  const [selectedModuleForLesson, setSelectedModuleForLesson] = useState<number | null>(null);
  const [newLessonId, setNewLessonId] = useState('');
  const navigate = useNavigate();

  // Функции для работы с markdown форматированием
  const insertMarkdown = (before: string, after: string = '', placeholder: string = 'текст') => {
    const textarea = document.querySelector('[data-markdown-editor]') as HTMLTextAreaElement;
    if (!textarea) return;

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const selectedText = textarea.value.substring(start, end);
    const textToInsert = selectedText || placeholder;

    const newText = textarea.value.substring(0, start) +
                   before + textToInsert + after +
                   textarea.value.substring(end);

    textarea.value = newText;
    textarea.focus();
    textarea.setSelectionRange(start + before.length, start + before.length + textToInsert.length);

    // Обновляем состояние
    // Здесь нужно вызвать onChange, но поскольку мы внутри компонента, нужно найти способ
  };

  const handleBold = () => insertMarkdown('**', '**', 'жирный текст');
  const handleItalic = () => insertMarkdown('*', '*', 'курсив');
  const handleCode = () => insertMarkdown('`', '`', 'код');
  const handleQuote = () => insertMarkdown('\n> ', '\n', 'цитата');
  const handleList = () => insertMarkdown('\n- ', '\n', 'элемент списка');
  const handleOrderedList = () => insertMarkdown('\n1. ', '\n', 'элемент списка');


  const handleAddModule = () => {
    const newModule: Module = {
      id: Math.max(...editData.modules.map((m: Module) => m.id), 0) + 1,
      title: 'Новый модуль',
      description: 'Описание модуля',
      lessons: []
    };
    setEditData({
      ...editData,
      modules: [...editData.modules, newModule]
    });
  };

  const handleAddLesson = (moduleId: number) => {
    setSelectedModuleForLesson(moduleId);
    setShowAddLessonModal(true);
  };

  const handleConfirmAddLesson = () => {
    if (!newLessonId.trim() || !selectedModuleForLesson) return;

    const lessonId = parseInt(newLessonId);
    if (isNaN(lessonId) || lessonId <= 0) {
      alert('ID урока должен быть положительным числом');
      return;
    }

    // Проверяем, что ID уникален
    const existingIds = editData.modules.flatMap((m: Module) => m.lessons.map((l: Lesson) => l.id));
    if (existingIds.includes(lessonId)) {
      alert(`Урок с ID ${lessonId} уже существует. Выберите другой ID.`);
      return;
    }

    const modules = editData.modules.map((module: Module) => {
      if (module.id === selectedModuleForLesson) {
        const newLesson: Lesson = {
          id: lessonId,
          title: 'Новый урок',
          duration: '10 мин',
          completed: false,
          locked: false,
          content: {
            title: 'Новый урок',
            markdown: '# Новый урок\n\nДобавьте содержание урока здесь...\n\n**Вы можете использовать форматирование:**\n\n- **Жирный текст**\n- *Курсив*\n- `Код`\n\n1. Нумерованные списки\n2. Также работают\n\n> Цитаты'
          },
          flashCards: [],
          quiz: []
        };
        return {
          ...module,
          lessons: [...module.lessons, newLesson]
        };
      }
      return module;
    });

    setEditData({ ...editData, modules });
    setShowAddLessonModal(false);
    setSelectedModuleForLesson(null);
    setNewLessonId('');
  };

  const handleDeleteModule = (moduleId: number) => {
    if (confirm('Удалить модуль со всеми уроками?')) {
      setEditData({
        ...editData,
        modules: editData.modules.filter((m: Module) => m.id !== moduleId)
      });
    }
  };

  const handleDeleteLesson = (moduleId: number, lessonId: number) => {
    if (confirm('Удалить урок?')) {
      const modules = editData.modules.map((module: Module) => {
        if (module.id === moduleId) {
          return {
            ...module,
            lessons: module.lessons.filter((l: Lesson) => l.id !== lessonId)
          };
        }
        return module;
      });
      setEditData({ ...editData, modules });
    }
  };

  const handleClearFlashCards = (moduleId: number, lessonId: number) => {
    if (confirm('Полностью очистить все флеш-карточки урока?')) {
      const modules = editData.modules.map((module: Module) => {
        if (module.id === moduleId) {
          return {
            ...module,
            lessons: module.lessons.map((lesson: Lesson) =>
              lesson.id === lessonId ? { ...lesson, flashCards: [] } : lesson
            )
          };
        }
        return module;
      });
      setEditData({ ...editData, modules });
    }
  };

  const handleClearQuiz = (moduleId: number, lessonId: number) => {
    if (confirm('Полностью очистить все вопросы квиза урока?')) {
      const modules = editData.modules.map((module: Module) => {
        if (module.id === moduleId) {
          return {
            ...module,
            lessons: module.lessons.map((lesson: Lesson) =>
              lesson.id === lessonId ? { ...lesson, quiz: [] } : lesson
            )
          };
        }
        return module;
      });
      setEditData({ ...editData, modules });
    }
  };


  const handleExportJSON = () => {
    const dataStr = JSON.stringify(editData, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'courseData.json';
    link.click();
    alert('JSON файл скачан! Замените содержимое src/data/courseData.json этим файлом.');
  };

  const handleImportJSON = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        try {
          const json = JSON.parse(event.target?.result as string);
          setEditData(json);
          alert('JSON файл успешно загружен!');
        } catch (error) {
          alert('Ошибка при чтении JSON файла');
        }
      };
      reader.readAsText(file);
    }
  };

  return (
    <div className="min-h-screen relative overflow-hidden pb-24">
      {/* Background */}
      <div className="fixed inset-0 -z-10">
        <div className="absolute -top-1/2 -left-1/2 w-full h-full bg-gradient-to-br from-primary/3 to-transparent rounded-full blur-3xl" />
        <div className="absolute -bottom-1/2 -right-1/2 w-full h-full bg-gradient-to-tl from-secondary/3 to-transparent rounded-full blur-3xl" />
      </div>

      {/* Validation Errors */}
      {validationErrors.length > 0 && (
        <div className="fixed top-20 left-4 right-4 z-50 bg-red-50 border border-red-200 rounded-lg p-4 shadow-lg">
          <h3 className="text-red-800 font-semibold mb-2">Ошибки валидации данных:</h3>
          <ul className="text-red-700 text-sm space-y-1">
            {validationErrors.map((error, index) => (
              <li key={index}>• {error}</li>
            ))}
          </ul>
          <button
            onClick={() => setValidationErrors([])}
            className="mt-2 text-red-600 hover:text-red-800 text-sm underline"
          >
            Скрыть ошибки
          </button>
        </div>
      )}

      {/* Header */}
      <div className="fixed top-0 left-0 right-0 z-40 glass backdrop-blur-xl border-b border-white/20">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gradient">Редактор курса</h1>
            <p className="text-sm text-gray-600">Административная панель</p>
          </div>
          
          <div className="flex items-center gap-3">
            <label className="relative">
              <input
                type="file"
                accept=".json"
                onChange={handleImportJSON}
                className="hidden"
              />
              <motion.div
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="px-4 py-2 glass rounded-xl font-medium shadow-lg backdrop-blur-xl border border-white/20 hover:bg-primary/10 transition-all duration-300 flex items-center gap-2 cursor-pointer text-gray-700"
              >
                <Upload className="w-4 h-4" />
                Импорт JSON
              </motion.div>
            </label>
            
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={handleExportJSON}
              className="px-4 py-2 bg-gradient-to-r from-secondary to-primary text-white rounded-xl font-medium shadow-lg hover:shadow-xl transition-all duration-300 flex items-center gap-2"
              style={{ outline: 'none' }}
            >
              <Download className="w-4 h-4" />
              Экспорт JSON
            </motion.button>
            
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => navigate('/courses')}
              className="px-4 py-2 bg-gradient-to-r from-primary to-primary-dark text-white rounded-xl font-medium shadow-lg hover:shadow-xl transition-all duration-300 flex items-center gap-2"
              style={{ outline: 'none' }}
            >
              <Home className="w-4 h-4" />
              К курсу
            </motion.button>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="pt-28 px-6 pb-32 max-w-7xl mx-auto">
        {/* Course Info */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="glass rounded-[32px] p-6 mb-6 border border-white/20"
        >
          <label className="block mb-4">
            <span className="text-sm font-medium text-gray-600 mb-2 block">Название курса:</span>
            <input
              type="text"
              value={editData.courseName}
              onChange={(e) => setEditData({ ...editData, courseName: e.target.value })}
              className="w-full text-xl font-bold glass border border-white/20 rounded-2xl px-4 py-3 focus:border-primary/50 transition-all duration-300 text-gray-800"
              style={{ outline: 'none' }}
            />
          </label>
          
          <label className="block">
            <span className="text-sm font-medium text-gray-600 mb-2 block">Общий прогресс (%):</span>
            <input
              type="number"
              min="0"
              max="100"
              value={editData.totalProgress}
              onChange={(e) => setEditData({ ...editData, totalProgress: parseInt(e.target.value) || 0 })}
              className="w-32 glass border border-white/20 rounded-2xl px-4 py-2 focus:border-primary/50 transition-all duration-300 text-gray-800"
              style={{ outline: 'none' }}
            />
          </label>
        </motion.div>

        {/* Modules */}
        <div className="space-y-6">
          {editData.modules.map((module: Module, moduleIndex: number) => (
            <motion.div
              key={module.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: moduleIndex * 0.1, duration: 0.5 }}
              className="glass rounded-[32px] p-6 border border-white/20"
            >
              {/* Module Header */}
              <div className="flex items-start justify-between mb-4 pb-4 border-b border-white/10">
                <div className="flex-1 space-y-3">
                  <div className="flex items-center gap-3">
                    <span className="text-sm font-bold text-primary">Модуль {module.id}</span>
                  </div>
                  <input
                    type="text"
                    value={module.title}
                    onChange={(e) => {
                      const modules = editData.modules.map((m: Module) =>
                        m.id === module.id ? { ...m, title: e.target.value } : m
                      );
                      setEditData({ ...editData, modules });
                    }}
                    className="w-full font-bold text-lg glass border border-white/20 rounded-xl px-3 py-2 focus:border-primary/50 transition-all duration-300 text-gray-800"
                    placeholder="Название модуля"
                    style={{ outline: 'none' }}
                  />
                  <input
                    type="text"
                    value={module.description}
                    onChange={(e) => {
                      const modules = editData.modules.map((m: Module) =>
                        m.id === module.id ? { ...m, description: e.target.value } : m
                      );
                      setEditData({ ...editData, modules });
                    }}
                    className="w-full text-sm glass border border-white/20 rounded-xl px-3 py-2 focus:border-primary/50 transition-all duration-300 text-gray-600"
                    placeholder="Описание модуля"
                    style={{ outline: 'none' }}
                  />
                </div>
                
                <div className="flex gap-2 ml-4">
                  <motion.button
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                    onClick={() => handleAddLesson(module.id)}
                    className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center hover:bg-primary/20 transition-colors"
                    style={{ outline: 'none' }}
                    title="Добавить урок"
                  >
                    <Plus className="w-5 h-5 text-primary" />
                  </motion.button>
                  
                  <motion.button
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                    onClick={() => handleDeleteModule(module.id)}
                    className="w-10 h-10 rounded-xl bg-red-50 flex items-center justify-center hover:bg-red-100 transition-colors"
                    style={{ outline: 'none' }}
                    title="Удалить модуль"
                  >
                    <Trash2 className="w-5 h-5 text-red-500" />
                  </motion.button>
                </div>
              </div>

              {/* Lessons */}
              <div className="space-y-3">
                {module.lessons.map((lesson: Lesson) => (
                  <div key={lesson.id} className="bg-white/5 rounded-2xl p-4 border border-white/10">
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex-1 space-y-2">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold text-primary">Урок {lesson.id}</span>
                          <label className="flex items-center gap-2">
                            <input
                              type="checkbox"
                              checked={lesson.locked}
                              onChange={(e) => {
                                const modules = editData.modules.map((m: Module) => {
                                  if (m.id === module.id) {
                                    return {
                                      ...m,
                                      lessons: m.lessons.map((l: Lesson) =>
                                        l.id === lesson.id ? { ...l, locked: e.target.checked } : l
                                      )
                                    };
                                  }
                                  return m;
                                });
                                setEditData({ ...editData, modules });
                              }}
                              className="rounded"
                            />
                            <span className="text-xs text-gray-500">Заблокирован</span>
                          </label>
                        </div>
                        
                        <input
                          type="text"
                          value={lesson.title}
                          onChange={(e) => {
                            const modules = editData.modules.map((m: Module) => {
                              if (m.id === module.id) {
                                return {
                                  ...m,
                                  lessons: m.lessons.map((l: Lesson) =>
                                    l.id === lesson.id ? { ...l, title: e.target.value, content: { ...l.content, title: e.target.value } } : l
                                  )
                                };
                              }
                              return m;
                            });
                            setEditData({ ...editData, modules });
                          }}
                          className="w-full text-sm font-semibold glass border border-white/20 rounded-lg px-3 py-2 focus:border-primary/50 transition-all text-gray-700"
                          placeholder="Название урока"
                          style={{ outline: 'none' }}
                        />
                        
                        <input
                          type="text"
                          value={lesson.duration}
                          onChange={(e) => {
                            const modules = editData.modules.map((m: Module) => {
                              if (m.id === module.id) {
                                return {
                                  ...m,
                                  lessons: m.lessons.map((l: Lesson) =>
                                    l.id === lesson.id ? { ...l, duration: e.target.value } : l
                                  )
                                };
                              }
                              return m;
                            });
                            setEditData({ ...editData, modules });
                          }}
                          className="w-32 text-xs glass border border-white/20 rounded-lg px-3 py-2 focus:border-primary/50 transition-all text-gray-500"
                          placeholder="Длительность"
                          style={{ outline: 'none' }}
                        />
                      </div>
                      
                      <motion.button
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.9 }}
                        onClick={() => handleDeleteLesson(module.id, lesson.id)}
                        className="w-8 h-8 rounded-lg bg-red-50 flex items-center justify-center hover:bg-red-100 transition-colors flex-shrink-0"
                        style={{ outline: 'none' }}
                        title="Удалить урок"
                      >
                        <Trash2 className="w-4 h-4 text-red-500" />
                      </motion.button>
                    </div>
                    
                    <button
                      onClick={() => setEditingLesson(editingLesson === lesson.id ? null : lesson.id)}
                      className="text-xs text-primary hover:underline mb-2"
                      style={{ outline: 'none' }}
                    >
                      {editingLesson === lesson.id ? '▼ Скрыть контент' : '▶ Редактировать контент'}
                    </button>
                    
                    {editingLesson === lesson.id && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        transition={{ duration: 0.3 }}
                        className="mt-3"
                      >
                        {/* Панель форматирования */}
                        <div className="flex flex-wrap gap-2 mb-3 p-3 bg-white/30 rounded-lg">
                          <motion.button
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={handleBold}
                            className="flex items-center gap-1 px-3 py-1 text-xs bg-white/50 hover:bg-white/70 rounded-md transition-colors"
                            title="Жирный текст"
                            style={{ outline: 'none' }}
                          >
                            <Bold className="w-3 h-3" />
                            Жирный
                          </motion.button>

                          <motion.button
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={handleItalic}
                            className="flex items-center gap-1 px-3 py-1 text-xs bg-white/50 hover:bg-white/70 rounded-md transition-colors"
                            title="Курсив"
                            style={{ outline: 'none' }}
                          >
                            <Italic className="w-3 h-3" />
                            Курсив
                          </motion.button>

                          <motion.button
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={handleCode}
                            className="flex items-center gap-1 px-3 py-1 text-xs bg-white/50 hover:bg-white/70 rounded-md transition-colors"
                            title="Код"
                            style={{ outline: 'none' }}
                          >
                            <Code className="w-3 h-3" />
                            Код
                          </motion.button>

                          <motion.button
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={handleList}
                            className="flex items-center gap-1 px-3 py-1 text-xs bg-white/50 hover:bg-white/70 rounded-md transition-colors"
                            title="Маркированный список"
                            style={{ outline: 'none' }}
                          >
                            <List className="w-3 h-3" />
                            Список
                          </motion.button>

                          <motion.button
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={handleOrderedList}
                            className="flex items-center gap-1 px-3 py-1 text-xs bg-white/50 hover:bg-white/70 rounded-md transition-colors"
                            title="Нумерованный список"
                            style={{ outline: 'none' }}
                          >
                            <ListOrdered className="w-3 h-3" />
                            Нум. список
                          </motion.button>

                          <motion.button
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={handleQuote}
                            className="flex items-center gap-1 px-3 py-1 text-xs bg-white/50 hover:bg-white/70 rounded-md transition-colors"
                            title="Цитата"
                            style={{ outline: 'none' }}
                          >
                            <Quote className="w-3 h-3" />
                            Цитата
                          </motion.button>
                        </div>

                        <textarea
                          data-markdown-editor
                          value={lesson.content.markdown || ''}
                          onChange={(e) => {
                            const modules = editData.modules.map((m: Module) => {
                              if (m.id === module.id) {
                                return {
                                  ...m,
                                  lessons: m.lessons.map((l: Lesson) =>
                                    l.id === lesson.id
                                      ? {
                                          ...l,
                                          content: {
                                            ...l.content,
                                            markdown: e.target.value
                                          }
                                        }
                                      : l
                                  )
                                };
                              }
                              return m;
                            });
                            setEditData({ ...editData, modules });
                          }}
                          rows={12}
                          className="w-full text-sm bg-white/50 border border-white/20 rounded-xl p-4 focus:border-primary/50 transition-all text-gray-700 resize-y font-mono"
                          placeholder="Содержание урока в формате Markdown

**Жирный текст**
*Курсив*
`Код`
- Маркированный список
1. Нумерованный список
> Цитата"
                          style={{ outline: 'none' }}
                        />
                        <p className="text-xs text-gray-500 mt-2">
                          💡 Совет: Используйте кнопки форматирования выше или пишите в формате Markdown. Поддерживается **жирный**, *курсив*, списки, цитаты и код.
                        </p>
                      </motion.div>
                    )}
                    
                    {/* Flash Cards Section */}
                    <div className="mt-3 pt-3 border-t border-white/10">
                      <div className="flex items-center gap-2 mb-2">
                        <button
                          onClick={() => setEditingFlashCards(editingFlashCards === lesson.id ? null : lesson.id)}
                          className="text-xs text-primary hover:underline"
                          style={{ outline: 'none' }}
                        >
                          {editingFlashCards === lesson.id ? '▼ Скрыть флеш-карточки' : '▶ Редактировать флеш-карточки'}
                        </button>
                        {(lesson.flashCards?.length || 0) > 0 && (
                          <motion.button
                            whileHover={{ scale: 1.1 }}
                            whileTap={{ scale: 0.9 }}
                            onClick={() => handleClearFlashCards(module.id, lesson.id)}
                            className="w-6 h-6 rounded bg-red-50 hover:bg-red-100 flex items-center justify-center transition-colors"
                            style={{ outline: 'none' }}
                            title="Очистить все флеш-карточки"
                          >
                            <Trash2 className="w-3 h-3 text-red-500" />
                          </motion.button>
                        )}
                      </div>
                      
                      {editingFlashCards === lesson.id && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          transition={{ duration: 0.3 }}
                          className="mt-3"
                        >
                          <textarea
                            value={JSON.stringify(lesson.flashCards || [], null, 2)}
                            onChange={(e) => {
                              try {
                                const flashCards = JSON.parse(e.target.value);
                                const modules = editData.modules.map((m: Module) => {
                                  if (m.id === module.id) {
                                    return {
                                      ...m,
                                      lessons: m.lessons.map((l: Lesson) =>
                                        l.id === lesson.id ? { ...l, flashCards } : l
                                      )
                                    };
                                  }
                                  return m;
                                });
                                setEditData({ ...editData, modules });
                              } catch (e) {
                                // Игнорируем ошибки парсинга во время ввода
                              }
                            }}
                            rows={6}
                            className="w-full text-xs bg-white/50 border border-white/20 rounded-xl p-3 focus:border-primary/50 transition-all text-gray-700 resize-y font-mono"
                            placeholder='[{"term": "Термин", "definition": "Определение"}, {"term": "Термин 2", "definition": "Определение 2"}]'
                            style={{ outline: 'none' }}
                          />
                          <p className="text-xs text-gray-500 mt-2">
                            💡 Формат: массив объектов с полями "term" (термин) и "definition" (определение)
                          </p>
                        </motion.div>
                      )}
                    </div>

                    {/* Quiz Section */}
                    <div className="mt-3 pt-3 border-t border-white/10">
                      <div className="flex items-center gap-2 mb-2">
                        <button
                          onClick={() => setEditingQuiz(editingQuiz === lesson.id ? null : lesson.id)}
                          className="text-xs text-secondary hover:underline"
                          style={{ outline: 'none' }}
                        >
                          {editingQuiz === lesson.id ? '▼ Скрыть квиз' : '▶ Редактировать квиз/тест'}
                        </button>
                        {(lesson.quiz?.length || 0) > 0 && (
                          <motion.button
                            whileHover={{ scale: 1.1 }}
                            whileTap={{ scale: 0.9 }}
                            onClick={() => handleClearQuiz(module.id, lesson.id)}
                            className="w-6 h-6 rounded bg-red-50 hover:bg-red-100 flex items-center justify-center transition-colors"
                            style={{ outline: 'none' }}
                            title="Очистить все вопросы квиза"
                          >
                            <Trash2 className="w-3 h-3 text-red-500" />
                          </motion.button>
                        )}
                      </div>
                      
                      {editingQuiz === lesson.id && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          transition={{ duration: 0.3 }}
                          className="mt-3"
                        >
                          <textarea
                            value={JSON.stringify(lesson.quiz || [], null, 2)}
                            onChange={(e) => {
                              try {
                                const quiz = JSON.parse(e.target.value);
                                const modules = editData.modules.map((m: Module) => {
                                  if (m.id === module.id) {
                                    return {
                                      ...m,
                                      lessons: m.lessons.map((l: Lesson) =>
                                        l.id === lesson.id ? { ...l, quiz } : l
                                      )
                                    };
                                  }
                                  return m;
                                });
                                setEditData({ ...editData, modules });
                              } catch (e) {
                                // Игнорируем ошибки парсинга
                              }
                            }}
                            rows={10}
                            className="w-full text-xs bg-white/50 border border-white/20 rounded-xl p-3 focus:border-primary/50 transition-all text-gray-700 resize-y font-mono"
                            placeholder='[{"id": 1, "question": "Вопрос?", "options": ["A", "B", "C", "D"], "correctAnswer": 0, "explanation": "Объяснение"}]'
                            style={{ outline: 'none' }}
                          />
                          <p className="text-xs text-gray-500 mt-2">
                            💡 Формат: массив объектов. "correctAnswer" - индекс правильного ответа (0 = первый, 1 = второй и т.д.)
                          </p>
                        </motion.div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          ))}
        </div>

        {/* Add Module Button */}
        <motion.button
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={handleAddModule}
          className="w-full mt-6 p-6 glass rounded-[32px] border-2 border-dashed border-primary/30 hover:border-primary/50 transition-all duration-300 flex items-center justify-center gap-2 text-primary font-medium"
          style={{ outline: 'none' }}
        >
          <Plus className="w-5 h-5" />
          Добавить модуль
        </motion.button>

        {/* Save Info */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="mt-6 glass rounded-2xl p-4 border border-primary/20"
        >
          <p className="text-sm text-gray-700 mb-2">
            <strong>Важно:</strong> После редактирования нажмите "Экспорт JSON" и замените содержимое файла <code className="px-2 py-1 bg-gray-100 rounded text-xs">src/data/courseData.json</code> на скачанный файл.
          </p>
          <p className="text-xs text-gray-600">
            Изменения на сайте появятся после сохранения файла и перезагрузки страницы.
          </p>
        </motion.div>
      </div>

      {/* Add Lesson Modal */}
      {showAddLessonModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            className="glass rounded-[32px] p-8 max-w-md w-full shadow-2xl backdrop-blur-xl border border-white/20"
          >
            <h3 className="text-xl font-bold text-gray-800 mb-6">Добавить новый урок</h3>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  ID урока (уникальный номер)
                </label>
                <input
                  type="number"
                  value={newLessonId}
                  onChange={(e) => setNewLessonId(e.target.value)}
                  placeholder="Введите ID урока (например: 4)"
                  className="w-full px-4 py-3 glass rounded-2xl border border-white/20 focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all duration-300"
                  min="1"
                />
              </div>
            </div>

            <div className="flex gap-3 mt-8">
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={handleConfirmAddLesson}
                className="flex-1 px-6 py-3 bg-gradient-to-r from-primary to-primary-dark text-white rounded-2xl font-medium shadow-lg hover:shadow-xl transition-all duration-300"
                style={{ outline: 'none' }}
              >
                Добавить урок
              </motion.button>

              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => {
                  setShowAddLessonModal(false);
                  setSelectedModuleForLesson(null);
                  setNewLessonId('');
                }}
                className="px-6 py-3 glass rounded-2xl font-medium text-gray-700 hover:bg-white/10 transition-all duration-300"
                style={{ outline: 'none' }}
              >
                Отмена
              </motion.button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
};

export default CourseEditor;
