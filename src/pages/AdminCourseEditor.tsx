import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import CourseEditor from '../components/CourseEditor';
import courseDataJson from '../data/courseData.json';

const AdminCourseEditor = () => {
  const navigate = useNavigate();
  const [isAuthorized, setIsAuthorized] = useState(false);
  const [courseData] = useState(courseDataJson);

  useEffect(() => {
    // Проверяем авторизацию
    const adminToken = sessionStorage.getItem('isAdmin');
    
    if (adminToken === 'true') {
      setIsAuthorized(true);
    } else {
      // Редирект на страницу авторизации
      navigate('/admin');
    }
  }, [navigate]);

  const handleSave = (_newData: any) => {
    // В реальном приложении здесь была бы отправка на сервер
  };

  if (!isAuthorized) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-gray-600">Проверка доступа...</p>
      </div>
    );
  }

  return <CourseEditor courseData={courseData} onSave={handleSave} />;
};

export default AdminCourseEditor;
