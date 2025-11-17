import React, { createContext, useContext, useState, useEffect } from 'react';

interface User {
    id: number;
    email: string;
    username: string;
    full_name?: string;
    // telegram_chat_id?: string; // <-- УДАЛЯЕМ ЭТУ СТРОКУ
    created_at: string;
    progress: {
        completed_lessons: number[];
        current_lesson_id: number;
        total_points: number;
        quiz_results: Record<string, any>;
    };
}

interface AuthContextType {
    user: User | null;
    token: string | null;
    login: (email: string, password: string) => Promise<void>;
    register: (email: string, username: string, password: string, fullName?: string) => Promise<void>;
    logout: () => void;
    updateProgress: (progress: Partial<User['progress']>) => Promise<void>;
    isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        console.error('useAuth must be used within AuthProvider');
        // Возвращаем дефолтные значения вместо ошибки, чтобы приложение не падало
        return {
            user: null,
            token: null,
            login: async () => { },
            register: async () => { },
            logout: () => { },
            updateProgress: async () => { },
            isLoading: true
        };
    }
    return context;
};

interface AuthProviderProps {
    children: React.ReactNode;
}

export const AuthProvider = ({ children }: AuthProviderProps) => {
    const [user, setUser] = useState<User | null>(null);
    const [token, setToken] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    // Загружаем токен из localStorage при старте
    useEffect(() => {
        const storedToken = localStorage.getItem('token');
        if (storedToken) {
            setToken(storedToken);
            fetchCurrentUser(storedToken);
        } else {
            setIsLoading(false);
        }
    }, []);

    const fetchCurrentUser = async (authToken: string) => {
        try {
            const response = await fetch('/api/auth/me', {
                headers: {
                    'Authorization': `Bearer ${authToken}`,
                },
            });

            if (response.ok) {
                const userData = await response.json();
                setUser(userData);
            } else {
                // Токен невалидный, очищаем
                localStorage.removeItem('token');
                setToken(null);
            }
        } catch (error) {
            console.error('Error fetching user:', error);
            localStorage.removeItem('token');
            setToken(null);
        } finally {
            setIsLoading(false);
        }
    };

    const register = async (email: string, username: string, password: string, fullName?: string) => {
        const response = await fetch('/api/auth/register', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                email,
                username,
                password,
                full_name: fullName,
            }),
        });

        if (!response.ok) {
            const error = await response.json();
            // Передаем полную информацию об ошибке
            const errorObj = new Error(error.detail || 'Ошибка регистрации');
            (errorObj as any).response = { status: response.status, data: error };
            throw errorObj;
        }

        // После регистрации автоматически логинимся
        await login(email, password);
    };

    const login = async (email: string, password: string) => {
        const response = await fetch('/api/auth/login', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ email, password }),
        });

        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.detail || 'Неверный email или пароль');
        }

        const data = await response.json();
        const authToken = data.access_token;

        localStorage.setItem('token', authToken);
        setToken(authToken);

        await fetchCurrentUser(authToken);
    };

    const logout = () => {
        localStorage.removeItem('token');
        setToken(null);
        setUser(null);
    };

    const updateProgress = async (progressData: Partial<User['progress']>) => {
        if (!token) return;

        try {
            const response = await fetch('/api/auth/progress', {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`,
                },
                body: JSON.stringify(progressData),
            });

            if (response.ok) {
                const updatedUser = await response.json();
                setUser(updatedUser);
            }
        } catch (error) {
            console.error('Error updating progress:', error);
        }
    };

    return (
        <AuthContext.Provider
            value={{
                user,
                token,
                login,
                register,
                logout,
                updateProgress,
                isLoading,
            }}
        >
            {children}
        </AuthContext.Provider>
    );
};

export default AuthContext;