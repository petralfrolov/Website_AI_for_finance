import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate, useLocation } from 'react-router-dom';
import { BookOpen, User, Award, Home, Menu, BarChart3 } from 'lucide-react';
import { useState, useEffect } from 'react';

const Navigation = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const [isExpanded, setIsExpanded] = useState(true);
    const [lastScrollY, setLastScrollY] = useState(0);

    const navItems = [
        { id: 0, name: 'На главную', icon: Home, color: 'from-primary to-primary-dark', path: '/' },
        { id: 1, name: 'Статьи', icon: BookOpen, color: 'from-primary to-primary-dark', path: '/articles' },
        { id: 2, name: 'Курсы', icon: Award, color: 'from-secondary to-primary', path: '/courses' },
        { id: 3, name: 'Профиль', icon: User, color: 'from-primary-light to-primary', path: '/profile' },
        { id: 4, name: 'Статистика', icon: BarChart3, color: 'from-primary-dark to-secondary', path: '/statistics' },
    ];

    useEffect(() => {
        const handleScroll = () => {
            const currentScrollY = window.scrollY;

            if (currentScrollY > lastScrollY && currentScrollY > 100) {
                setIsExpanded(false);
            } else if (currentScrollY < lastScrollY) {
                setIsExpanded(true);
            }

            setLastScrollY(currentScrollY);
        };

        window.addEventListener('scroll', handleScroll, { passive: true });

        return () => window.removeEventListener('scroll', handleScroll);
    }, [lastScrollY]);

    const handleNavigation = (path: string) => {
        // --- ИЗМЕНЕННАЯ ЛОГИКА ---
        // Убираем проверку telegram_chat_id, так как бэкенд сам его найдет
        // if (path === '/statistics') {
        //   if (user?.telegram_chat_id) {
        //     navigate(`/statistics/${user.telegram_chat_id}`);
        //   } else {
        //     alert('Статистика доступна только зарегистрированным пользователям');
        //   }
        // } else {
        //   navigate(path);
        // }
        // ---
        // Новая простая логика:
        navigate(path);
        // --- КОНЕЦ ИЗМЕНЕНИЙ ---
    };

    const isActive = (path: string) => {
        if (path === '/statistics') {
            // Для статистики проверяем, начинается ли путь с /statistics
            return location.pathname.startsWith('/statistics'); // <-- Убрали /
        }
        return location.pathname === path;
    };

    return (
        <motion.div
            initial={{ opacity: 0, y: 100 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6, duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
            onMouseEnter={() => setIsExpanded(true)}
            className="fixed bottom-8 left-8 z-50"
        >
            <div className="glass rounded-3xl p-4 shadow-2xl backdrop-blur-xl border border-white/20 overflow-hidden">
                <div className="flex gap-3">
                    <AnimatePresence mode="popLayout">
                        {navItems.map((item) => {
                            const Icon = item.icon;
                            const active = isActive(item.path);
                            const isHomeButton = item.id === 0;

                            if (!isExpanded && !isHomeButton) {
                                return null;
                            }

                            return (
                                <motion.button
                                    key={item.id}
                                    layout
                                    initial={{ opacity: 0, scale: 0.5 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    exit={{ opacity: 0, scale: 0.5 }}
                                    transition={{
                                        layout: { duration: 0.8, ease: [0.16, 1, 0.3, 1] },
                                        opacity: { duration: 0.6, ease: [0.16, 1, 0.3, 1] },
                                        scale: { duration: 0.6, ease: [0.16, 1, 0.3, 1] },
                                    }}
                                    whileHover={{ scale: 1.1, y: -3, transition: { duration: 0.3 } }}
                                    whileTap={{ scale: 0.95, transition: { duration: 0.2 } }}
                                    onClick={() => handleNavigation(item.path)}
                                    className={`group relative w-20 flex-shrink-0 focus:outline-none focus-visible:outline-none`}
                                    style={{
                                        outline: 'none',
                                        boxShadow: 'none',
                                        border: 'none',
                                    }}
                                >
                                    {active && (
                                        <div className="absolute inset-0 bg-gradient-to-br from-primary/30 to-primary-dark/30 rounded-2xl blur-lg" />
                                    )}

                                    <div className={`absolute inset-0 bg-gradient-to-br ${item.color} ${active ? 'opacity-0' : 'opacity-0 group-hover:opacity-100'
                                        } rounded-2xl transition-opacity duration-500 blur-xl`} />

                                    <div className={`relative flex flex-col items-center justify-center h-20 rounded-2xl glass-hover transition-all duration-500 ${active ? 'bg-gradient-to-br from-white/20 to-white/10' : ''
                                        }`}>
                                        <Icon className={`w-6 h-6 ${active ? 'text-white' : 'text-primary group-hover:text-white'
                                            } transition-colors duration-500`} />
                                        <span className={`text-xs ${active ? 'text-white' : 'text-gray-700 group-hover:text-white'
                                            } font-medium mt-1 transition-colors duration-500 whitespace-nowrap`}>
                                            {item.name}
                                        </span>
                                    </div>

                                    <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-white/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                                </motion.button>
                            );
                        })}

                        {!isExpanded && (
                            <motion.button
                                key="menu-trigger"
                                layout
                                initial={{ opacity: 0, scale: 0.5 }}
                                animate={{ opacity: 1, scale: 1 }}
                                exit={{ opacity: 0, scale: 0.5 }}
                                transition={{
                                    layout: { duration: 0.8, ease: [0.16, 1, 0.3, 1] },
                                    opacity: { duration: 0.6, ease: [0.16, 1, 0.3, 1] },
                                    scale: { duration: 0.6, ease: [0.16, 1, 0.3, 1] },
                                }}
                                whileHover={{ scale: 1.1, y: -3, transition: { duration: 0.3 } }}
                                whileTap={{ scale: 0.95, transition: { duration: 0.2 } }}
                                onMouseEnter={() => setIsExpanded(true)}
                                className="group relative w-20 flex-shrink-0 focus:outline-none focus-visible:outline-none"
                                style={{
                                    outline: 'none',
                                    boxShadow: 'none',
                                    border: 'none',
                                }}
                            >
                                <div className="relative flex flex-col items-center justify-center h-20 rounded-2xl glass-hover transition-all duration-500">
                                    <Menu className="w-6 h-6 text-primary group-hover:text-white transition-colors duration-500" />
                                    <span className="text-xs text-gray-700 group-hover:text-white font-medium mt-1 transition-colors duration-500 whitespace-nowrap">
                                        Меню
                                    </span>
                                </div>

                                <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-white/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                            </motion.button>
                        )}
                    </AnimatePresence>
                </div>
            </div>
        </motion.div>
    );
};

export default Navigation;