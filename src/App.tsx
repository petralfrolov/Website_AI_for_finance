import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';

import HomePage from './pages/HomePage';
import ArticlesPage from './pages/ArticlesPage';
import ArticlePage from './pages/ArticlePage';
import CoursePage from './pages/CoursePage';
import StatisticsPage from './pages/StatisticsPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import ProfilePage from './pages/ProfilePage';
import AdminAuth from './pages/AdminAuth';
import AdminCourseEditor from './pages/AdminCourseEditor';

function App() {
    return (
        <Router>
            <AuthProvider>
                <Routes>
                    {/* Публичные маршруты */}
                    <Route path="/" element={<HomePage />} />
                    <Route path="/articles" element={<ArticlesPage />} />
                    <Route path="/articles/:id" element={<ArticlePage />} />
                    <Route path="/login" element={<LoginPage />} />
                    <Route path="/register" element={<RegisterPage />} />

                    {/* Защищенные маршруты */}
                    <Route
                        path="/courses"
                        element={
                            <ProtectedRoute>
                                <CoursePage />
                            </ProtectedRoute>
                        }
                    />
                    <Route
                        path="/statistics" // <-- ИЗМЕНЕНО (убрали /:telegram_id)
                        element={
                            <ProtectedRoute>
                                <StatisticsPage />
                            </ProtectedRoute>
                        }
                    />
                    <Route
                        path="/profile"
                        element={
                            <ProtectedRoute>
                                <ProfilePage />
                            </ProtectedRoute>
                        }
                    />

                    {/* Админ панель */}
                    <Route path="/admin" element={<AdminAuth />} />
                    <Route path="/admin/course-editor" element={<AdminCourseEditor />} />
                </Routes>
            </AuthProvider>
        </Router>
    );
}

export default App;