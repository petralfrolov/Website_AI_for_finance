// src/pages/StatisticsPage.tsx
// @ts-nocheck
import React, { useState, useEffect, useMemo } from 'react';
// import { useParams } from 'react-router-dom'; // <-- УБИРАЕМ
import axios from 'axios';
import { useAuth } from '../contexts/AuthContext';
import {
    BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
    AreaChart, Area,
    PieChart, Pie, Cell,
} from 'recharts';

// ----- КОНФИГУРАРАЦИЯ -----
// const ADMIN_API_KEY = import.meta.env.VITE_ADMIN_API_KEY; // <-- УБИРАЕМ (НЕБЕЗОПАСНО)
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
// -----------------------

// --- ВАША ПАЛИТРА ---
const PALETTE = {
    darkGreen: '#006600',
    darkerGreen: '#004700',
    teal: '#006666',
    olive: '#3d6600',
    darkOlive: '#2b4700',
};
const COLORS = [PALETTE.darkGreen, PALETTE.teal, PALETTE.olive, PALETTE.darkOlive, PALETTE.darkerGreen, '#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#AF19FF'];
// -----------------------

// --- Новые цвета для UI ---
const UI_COLORS = {
    pageBg: '#ffffff', // 3. Светлый фон для всей страницы
    sectionBg: '#ffffff', // 4. Фон-карточка для секций (белый)
    itemBg: '#f7f9fa', // 2. Контрастный фон для элементов (чуть темнее pageBg)
    lightGreen: '#f0f5f0', // 3. Светлый оттенок
    lightTeal: '#e6f0f0', // 3. Светлый оттенок
    lightOlive: '#f0f5e6', // 3. Светлый оттенок
};
// -----------------------


// --- Хелперы для дат ---
const formatDate = (date) => {
    return date.toISOString().split('T')[0];
};

const getToday = () => {
    return formatDate(new Date());
};

const getMonthAgo = () => {
    const today = new Date();
    const monthAgo = new Date(today.setMonth(today.getMonth() - 1));
    return formatDate(monthAgo);
};
// -----------------------


/**
 * Кастомный хук для обработки данных дашборда
 * (Обновлен для расчета finalBalance и percentageChange)
 */
function useProcessedData(dashboardData, startDate, endDate) {
    return useMemo(() => {
        if (!dashboardData) {
            return {
                incomeVsExpense: [],
                incomeCatKeys: [],
                budget503020: [],
                balanceHistory: [],
                budgetProgress: [],
                donutChartData: [],
                categoryMap: {},
                finalBalance: 0,
                percentageChange: 0,
            };
        }

        const { raw_data, analysis } = dashboardData;
        const { transactions: allTransactions, categories, accounts, budgets } = raw_data;
        const { budget_classification } = analysis;

        const categoryMap = {};
        categories.forEach(cat => {
            categoryMap[cat.id] = cat.name;
        });

        const startJSDate = new Date(startDate);
        startJSDate.setHours(0, 0, 0, 0);
        const endJSDate = new Date(endDate);
        endJSDate.setHours(23, 59, 59, 999);

        const filteredTransactions = allTransactions.filter(tx => {
            const txDate = new Date(tx.transaction_date);
            return txDate >= startJSDate && txDate <= endJSDate;
        });

        const transactionsByDay = new Map();
        filteredTransactions.forEach(tx => {
            const dateStr = tx.transaction_date;
            if (!transactionsByDay.has(dateStr)) {
                transactionsByDay.set(dateStr, []);
            }
            transactionsByDay.get(dateStr).push(tx);
        });

        // === НОВЫЙ РАСЧЕТ начального и конечного балансов на период ===
        const todayEnd = new Date();
        todayEnd.setHours(23, 59, 59, 999);

        // Текущий суммарный баланс по всем аккаунтам (как вернул API)
        const totalCurrentBalance = accounts.reduce(
            (sum, acc) => sum + parseFloat(acc.balance),
            0
        );

        let deltaStartToToday = 0; // сумма всех транзакций с startDate по сегодня
        let deltaEndToToday = 0;   // сумма всех транзакций между endDate и сегодня

        allTransactions.forEach(tx => {
            const txDate = new Date(tx.transaction_date);

            // знак транзакции (переводы игнорируем, как и в бэкенде)
            const signedAmount =
                tx.type === 'income'
                    ? parseFloat(tx.amount)
                    : tx.type === 'expense'
                        ? -parseFloat(tx.amount)
                        : 0;

            // с начала периода до сегодняшнего дня (включительно)
            if (txDate >= startJSDate && txDate <= todayEnd) {
                deltaStartToToday += signedAmount;
            }

            // между конечной датой и сегодняшним днем (endDate, today]
            if (txDate > endJSDate && txDate <= todayEnd) {
                deltaEndToToday += signedAmount;
            }
        });

        // Баланс на начало периода (до первой транзакции периода)
        const initialBalance = totalCurrentBalance - deltaStartToToday;

        // Баланс на конец периода (на конец endDate)
        const finalBalancePeriod = totalCurrentBalance - deltaEndToToday;
        // === КОНЕЦ нового расчета балансов ===

        const balanceHistory = [];
        let currentBalance = initialBalance;
        // --- ИЗМЕНЕНИЕ: Добавляем "нулевую" точку для графика ---
        // (Это баланс на *начало* дня startDate)
        const dayBefore = new Date(startDate);
        dayBefore.setDate(dayBefore.getDate() - 1);

        balanceHistory.push({
            date: formatDate(dayBefore), // Дата "вчерашнего" дня
            balance: initialBalance,       // Баланс на начало периода
            transactions: [],
            spending: 0,
        });
        // --- КОНЕЦ ИЗМЕНЕНИЯ ---
        const loopDate = new Date(startDate);
        const loopEndDate = new Date(endDate);
        loopEndDate.setHours(12, 0, 0, 0);

        // История баланса по дням от startDate до endDate
        while (loopDate <= loopEndDate) {
            const dateStr = formatDate(loopDate);
            const dayTransactions = transactionsByDay.get(dateStr) || [];

            const change = dayTransactions.reduce((sum, tx) => {
                return (
                    sum +
                    (tx.type === 'income'
                        ? parseFloat(tx.amount)
                        : -parseFloat(tx.amount))
                );
            }, 0);

            currentBalance += change;

            const daySpending = dayTransactions
                .filter(t => t.type === 'expense')
                .reduce((sum, t) => sum + parseFloat(t.amount), 0);

            balanceHistory.push({
                date: dateStr,
                balance: currentBalance,
                transactions: dayTransactions,
                spending: daySpending,
            });

            loopDate.setDate(loopDate.getDate() + 1);
        }

        // Итоговый баланс периода – по НОВОЙ формуле (а не из последней точки history)
        const startBalance =
            balanceHistory.length > 0
                ? balanceHistory[0].balance // Это initialBalance, который мы добавили
                : 0;

        // Баланс на КОНЕЦ периода (самая последняя точка графика)
        const finalBalance =
            balanceHistory.length > 0
                ? balanceHistory[balanceHistory.length - 1].balance
                : 0;

        let percentageChange = 0;
        if (Math.round(startBalance) !== 0) {
            percentageChange =
                ((finalBalance - startBalance) / Math.abs(startBalance)) * 100;
        } else if (finalBalance > 0) {
            percentageChange = 100.0;
        } else if (finalBalance < 0) {
            percentageChange = -100.0;
        }

        const categorySpending = {};
        filteredTransactions
            .filter(tx => tx.type === 'expense' && tx.category_id)
            .forEach(tx => {
                const catId = tx.category_id;
                if (!categorySpending[catId]) categorySpending[catId] = 0;
                categorySpending[catId] += parseFloat(tx.amount);
            });

        // --- "Бублик" по расходам ---
        const expensesByCategory = Object.keys(categorySpending)
            .map(catId => ({
                name: categoryMap[catId] || `ID ${catId}`,
                value: categorySpending[catId],
            }))
            .filter(item => item.value > 0);

        const sortedExpenses = [...expensesByCategory].sort(
            (a, b) => b.value - a.value
        );
        const top10 = sortedExpenses.slice(0, 10);
        const other = sortedExpenses.slice(10);
        const otherValue = other.reduce((sum, cat) => sum + cat.value, 0);
        const donutChartData = [...top10];
        if (otherValue > 0) {
            donutChartData.push({ name: 'Другое', value: otherValue });
        }
        const finalDonutChartData = donutChartData.sort(
            (a, b) => b.value - a.value
        );

        const totalIncome = filteredTransactions
            .filter(tx => tx.type === 'income')
            .reduce((sum, tx) => sum + parseFloat(tx.amount), 0);
        const totalExpense = filteredTransactions
            .filter(tx => tx.type === 'expense')
            .reduce((sum, tx) => sum + parseFloat(tx.amount), 0);

        // --- Данные для сложенного графика Доходы vs Расходы ---
        const categoryIncomeByName = {};
        filteredTransactions
            .filter(tx => tx.type === 'income' && tx.category_id)
            .forEach(tx => {
                const catName =
                    categoryMap[tx.category_id] || `ID ${tx.category_id}`;
                if (!categoryIncomeByName[catName]) {
                    categoryIncomeByName[catName] = 0;
                }
                categoryIncomeByName[catName] += parseFloat(tx.amount);
            });

        const incomeCatKeys = Object.keys(categoryIncomeByName);

        const incomeData = { name: 'Доходы' };
        incomeCatKeys.forEach(key => {
            incomeData[key] = categoryIncomeByName[key];
        });

        const expenseData = { name: 'Расходы', Расходы: totalExpense };
        const balanceData = {
            name: 'Баланс',
            Баланс: totalIncome - totalExpense,
        };

        const incomeVsExpense = [incomeData, expenseData, balanceData];

        let needs = 0,
            wants = 0,
            savings = 0,
            uncategorized = 0;
        Object.entries(categorySpending).forEach(([catId, amount]) => {
            const numCatId = parseInt(catId, 10);
            if (budget_classification.needs_categories.includes(numCatId))
                needs += amount;
            else if (budget_classification.wants_categories.includes(numCatId))
                wants += amount;
            else if (
                budget_classification.savings_categories.includes(numCatId)
            )
                savings += amount;
            else uncategorized += amount;
        });

        savings = balanceData['Баланс']
        if (savings < 0)
            savings = 0

        const budget503020 = [
            { name: 'Потребности', value: needs },
            { name: 'Хотелки', value: wants },
            { name: 'Накопления', value: savings },
        ];
        //if (uncategorized > 0)
        //    budget503020.push({ name: 'Неясно', value: uncategorized });

        // --- ИЗМЕНЕНИЕ: Рассчитываем кол-во дней в выбранном периоде ---
        const endJSDate_clean = new Date(endDate);
        endJSDate_clean.setHours(0, 0, 0, 0); // Чистая дата (начало дня)

        const day_ms = 1000 * 60 * 60 * 24;
        const diffTime = endJSDate_clean.getTime() - startJSDate.getTime();
        // +1, чтобы период (15 нояб - 15 нояб) считался как 1 день
        const numDaysInPeriod = Math.round(diffTime / day_ms) + 1;

        // --- КОНЕЦ ИЗМЕНЕНИЯ ---

        const budgetProgress = budgets.map(budget => {
            const totalSpending = categorySpending[budget.category_id] || 0;

            // --- ИЗМЕНЕНИЕ: Расчет лимита для периода ---
            const monthly_limit_float = parseFloat(budget.monthly_limit);
            // 1. Считаем дневной лимит
            const daily_limit = monthly_limit_float / 30;
            // 2. Считаем лимит пропорционально дням в периоде
            const prorated_limit = daily_limit * numDaysInPeriod;
            // --- КОНЕЦ ИЗМЕНЕНИЯ ---

            // --- ИЗМЕНЕНИЕ: Используем prorated_limit для расчета % ---
            const percentage = prorated_limit > 0 ? (totalSpending / prorated_limit) * 100 : 0;

            const budgetTransactions = filteredTransactions.filter(
                tx => tx.category_id === budget.category_id && tx.type === 'expense'
            );

            return {
                category_id: budget.category_id,
                name: categoryMap[budget.category_id] || `ID ${budget.category_id}`,
                totalSpending,
                monthly_limit: prorated_limit, // <-- ИСПОЛЬЗУЕМ НОВЫЙ ЛИМИТ
                percentage: Math.min(percentage, 100),
                percentageLabel: percentage.toFixed(0),
                isOver: percentage > 100,
                transactions: budgetTransactions
            };
        }).sort((a, b) => b.percentage - a.percentage);

        return {
            incomeVsExpense,
            incomeCatKeys,
            budget503020,
            balanceHistory,
            budgetProgress,
            donutChartData: finalDonutChartData,
            categoryMap,
            finalBalance,
            percentageChange,
            startBalance,
            finalBalance
        };
    }, [dashboardData, startDate, endDate]);
}


function StatisticsPage() {
    const { user, token } = useAuth(); // <-- ПОЛУЧАЕМ ТОКЕН
    // const { telegram_id } = useParams(); // <-- УБИРАЕМ
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [dashboardData, setDashboardData] = useState(null);
    const [startDate, setStartDate] = useState(getMonthAgo());
    const [endDate, setEndDate] = useState(getToday());
    const [expandedBudgetId, setExpandedBudgetId] = useState(null);
    const [expandedDay, setExpandedDay] = useState(null);

    // --- НОВОЕ СОСТОЯНИЕ ---
    const [isAccountListExpanded, setIsAccountListExpanded] = useState(false);
    // ----------------------

    const processedData = useProcessedData(dashboardData, startDate, endDate);
    const { categoryMap = {} } = processedData;

    useEffect(() => {
        // --- ИЗМЕНЕНА ЛОГИКА ЗАГРУЗКИ ---
        if (!user || !token) { // Ждем пользователя и токен
            setLoading(false);
            return;
        }

        // // Проверка доступа больше не нужна, так как мы запрашиваем
        // // данные по токену, а бэкенд сам проверит права
        // if (user.telegram_chat_id !== telegram_id) {
        //     setError('У вас нет доступа к этим данным');
        //     setLoading(false);
        //     return;
        // }

        const fetchData = async () => {
            setLoading(true);
            setError(null);
            try {
                // Запрашиваем данные, используя токен
                const response = await axios.get(
                    `${API_BASE_URL}/api/v1/dashboard-data`, // <-- УБРАЛИ query param
                    {
                        headers: {
                            // 'X-Admin-Key': ADMIN_API_KEY, // <-- УБРАЛИ (НЕБЕЗОПАСНО)
                            'Authorization': `Bearer ${token}` // <-- ДОБАВИЛИ ТОКЕН
                        },
                    }
                );
                setDashboardData(response.data);
            } catch (err) {
                console.error("Ошибка при загрузке данных:", err);
                const errorDetail = err.response ?
                    (err.response.data.detail || err.message) :
                    err.message;

                if (err.response?.status === 404) {
                    setError("Аккаунт Telegram не привязан. Пожалуйста, привяжите аккаунт в 'Профиле', чтобы увидеть статистику.");
                } else {
                    setError(errorDetail);
                }
            }
            setLoading(false);
        };

        fetchData();
    }, [user, token]); // <-- ИЗМЕНИЛИ ЗАВИСИМОСТИ

    const formatCurrency = (value) => `${parseFloat(value).toLocaleString('ru-RU', { minimumFractionDigits: 0, maximumFractionDigits: 0 })} ₽`;

    const renderSortedLegend = (props) => {
        const { payload } = props; // массив элементов легенды

        if (!payload || payload.length === 0) return null;

        // сумма всех значений
        const total = payload.reduce(
            (sum, item) => sum + (item.payload?.value || 0),
            0
        );

        // сортируем по убыванию значения
        const sorted = [...payload].sort(
            (a, b) => (b.payload?.value || 0) - (a.payload?.value || 0)
        );

        return (
            <ul style={{ listStyle: 'none', margin: 0, padding: 0 }}>
                {sorted.map((entry, index) => {
                    const value = entry.payload?.value || 0;
                    const percent = total > 0 ? (value / total) * 100 : 0;

                    return (
                        <li key={`item-${index}`} style={{ marginBottom: 4 }}>
                            <span style={{ marginRight: 6 }}>
                                <svg width="10" height="10">
                                    <rect width="10" height="10" fill={entry.color} />
                                </svg>
                            </span>
                            {entry.value} - {percent.toFixed(1)}%
                        </li>
                    );
                })}
            </ul>
        );
    };


    // --- Стили ---
    const styles = `
        /* === (4) СТИЛЬ СЕКЦИИ === */
        .dashboard-section {
            background-color: ${UI_COLORS.sectionBg};
            border-radius: 24px;
            padding: 30px;
            margin-bottom: 20px;
            box-shadow: 0 12px 24px rgba(0,0,0,0.05);
            transition: all 0.3s ease-out;
        }

        /* Стили для Net Worth */
        .net-worth-container {
            /* Управляется через .dashboard-section */
            margin-bottom: 10px;
            text-align: left;
        }
        .net-worth-label {
            font-size: 0.9em;
            color: #888;
            text-transform: uppercase;
            letter-spacing: 0.5px;
        }
        .net-worth-value {
            font-size: 2.5em;
            font-weight: bold;
            color: #222;
            margin-right: 10px;
        }
        .net-worth-change {
            font-size: 1.5em;
            font-weight: bold;
        }
        .net-worth-change.positive {
            color: #48bb78; /* Green */
        }
        .net-worth-change.negative {
            color: #f56565; /* Red */
        }

        /* --- (4) СТИЛИ ДЛЯ СПИСКА СЧЕТОВ --- */
        .account-list-container {
            /* Теперь это .dashboard-section, убираем лишнее */
            overflow: hidden;
            /* padding: 0; Управляется .dashboard-section */
        }
        .account-list-toggle {
            padding: 0; /* Убираем паддинг, т.к. секция уже имеет его */
            margin-bottom: 10px; /* Отступ до списка */
            cursor: pointer;
            font-weight: bold;
            display: flex;
            justify-content: space-between;
            align-items: center;
            /* background-color: #f9f9f9; Убираем фон */
        }
        /* .account-list-toggle:hover {
            background-color: #f4f4f4;
        } */
        .account-list-toggle .arrow {
            font-size: 0.8em;
            transition: transform 0.3s;
        }
        .account-list-toggle .arrow.expanded {
            transform: rotate(90deg);
        }
        .account-list-collapsible {
            max-height: 0;
            opacity: 0;
            overflow: hidden;
            transition: max-height 0.4s ease-out, opacity 0.3s ease-in;
            /* padding: 0 15px; Убираем, будет в .account-item */
        }
        .account-list-collapsible.expanded {
            max-height: 500px; /* Or a large enough value */
            opacity: 1;
            /* padding: 15px 15px; Убираем */
        }

        /* === (1, 2) СТИЛЬ ЭЛЕМЕНТА СПИСКА СЧЕТОВ === */
        .account-item {
            display: flex;
            justify-content: space-between;
            padding: 10px 15px; /* (5) Паддинг */
            border-bottom: none; /* (2) Убрали обводку */
            background-color: ${UI_COLORS.itemBg}; /* (2) Контрастный фон */
            border-radius: 16px; /* (1) Скругленный прямоугольник */
            margin-bottom: 8px; /* (5) Отступ */
        }
        .account-item:last-child {
            margin-bottom: 0; /* Убираем отступ у последнего */
        }
        .account-name {
            color: #333;
        }
        .account-balance {
            font-weight: bold;
            color: #111;
        }
        /* --- КОНЕЦ СТИЛЕЙ СПИСКА СЧЕТОВ --- */

        .budget-progress-container {
            display: flex;
            flex-direction: column;
            gap: 15px;
            /* margin-bottom: 30px; Управляется .dashboard-section */
        }

        /* === (4) СТИЛЬ ЭЛЕМЕНТА БЮДЖЕТА === */
        .budget-item {
            /* border: 1px solid #ddd; (2) Убираем */
            box-shadow: 0 2px 4px rgba(0,0,0,0.04); /* (2) Легкая тень */
            background-color: ${UI_COLORS.sectionBg}; /* (3) Белый фон (контраст к itemBg) */
            border: 1px solid #f0f0f0; /* (2) Едва заметная граница */

            border-radius: 16px;
            padding: 10px 15px;
            cursor: pointer;
            transition: background-color 0.2s, transform 0.2s;
        }
        .budget-item:hover {
            transform: translateY(-2px);
            box-shadow: 0 4px 8px rgba(0,0,0,0.06);
        }
        .budget-header {
            display: flex;
            justify-content: space-between;
            align-items: center;
            font-weight: bold;
            margin-bottom: 8px;
            padding: 5px;
            color: #333;
        }
        .budget-amounts {
            font-size: 0.9em; color: #555;
        }
        .budget-bar-container {
            height: 12px;
            width: 100%;
            background-color: #eee;
            border-radius: 10px;
            overflow: hidden;
        }
        .budget-bar {
            height: 100%;
            border-radius: 10px;
            transition: width 0.3s;
        }

        .transaction-list {
            max-height: 0;
            opacity: 0;
            overflow: hidden;
            transition: max-height 0.4s ease-out, opacity 0.3s ease-in, margin-top 0.3s ease-out;
            padding-top: 0;
            border-top: 1px dashed #ccc;
            display: flex;
            flex-direction: column;
            gap: 0; /* --- ИЗМЕНЕНО: Убираем gap --- */

            /* --- (Request 3) Шрифт крупнее --- */
            font-size: 1.25em; /* Было 0.9em */

            color: #444;
        }
        .transaction-list.expanded {
            max-height: 500px;
            opacity: 1;
            margin-top: 10px;
            padding-top: 10px;
        }

        /* === (2) СТИЛЬ ЭЛЕМЕНТА ТРАНЗАКЦИИ === */
        .transaction-item {
            background-color: ${UI_COLORS.itemBg}; /* (2) Контрастный фон */
            border: none; /* (2) Убрали обводку */
            border-radius: 12px; /* Скругленные края */
            padding: 12px 18px;
            margin-bottom: 8px; /* Расстояние между блоками */
            display: flex;
            justify-content: space-between;
            align-items: center; /* Центрируем по вертикали */
        }
        .tx-details { /* Новый контейнер для текста */
            display: flex;
            flex-direction: column;
            justify-content: center;
        }
        .tx-main-text { /* Основной текст (комментарий или категория) */
            font-size: 1em; /* 1em от 1.25em родителя */
            color: #222;
            font-weight: 500;
        }
        .tx-sub-text { /* Новый класс для под-текста */
            font-size: 0.8em; /* Мелкий шрифт */
            color: #666;
            margin-top: 2px;
        }
        .tx-amount-container { /* Новый контейнер для суммы */
             font-weight: bold;
             font-size: 1.05em;
             margin-left: 10px;
             white-space: nowrap;
             text-align: right;
        }
        /* --- КОНЕЦ ИЗМЕНЕНИЙ СТИЛЕЙ ТРАНЗАКЦИЙ --- */

        .tx-amount-income { color: #48bb78; }
        .tx-amount-expense { color: #f56565; }

        .daily-breakdown-container {
            display: flex;
            overflow-x: auto;
            padding: 10px 5px;
            gap: 8px;
            margin-bottom: 10px;
            scrollbar-width: thin;
            scrollbar-color: #ccc #f0f0f0;
        }
        .daily-breakdown-container::-webkit-scrollbar { height: 8px; }
        .daily-breakdown-container::-webkit-scrollbar-track { background: #f0f0f0; border-radius: 4px; }
        .daily-breakdown-container::-webkit-scrollbar-thumb { background: #ccc; border-radius: 4px; }

        .day-square {
            flex-shrink: 0;
            width: 80px;
            height: 70px;
            border: 2px solid ${UI_COLORS.sectionBg}; /* (4) Граница в цвет фона секции */
            border-radius: 16px;
            cursor: pointer;
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            background-color: ${UI_COLORS.lightGreen}; /* (4) Фон секции (белый) */
            transition: background-color 0.2s, border-color 0.2s, box-shadow 0.2s;
            font-size: 0.8em;
            color: #333;
        }
        .day-square:hover {
            background-color: ${UI_COLORS.itemBg}; /* (2) Контрастный фон */
        }
        .day-square.active {
            background-color: ${UI_COLORS.lightGreen}; /* (3) Цвет палитры */
            border-color: ${PALETTE.darkGreen};
            box-shadow: 0 0 5px ${PALETTE.darkGreen}40;
        }
        .day-square-date {
            font-size: 1.3em;
            font-weight: bold;
        }
        .day-square-spending {
            color: #555;
            font-size: 0.9em;
            margin-top: 4px;
        }

        .expanded-day-transactions {
            max-height: 0;
            opacity: 0;
            overflow: hidden;
            border: 0px solid #ddd;
            padding: 0 15px;
            margin-bottom: 0;
            transition: all 0.4s ease-out;
            border-radius: 8px;
            color: #333;
        }
        .expanded-day-transactions.expanded {
            max-height: 1000px;
            opacity: 1;
            padding: 15px;
            /* border-width: 1px; (2) Убираем */
            margin-top: 10px; /* (5) Добавляем отступ */
            /* margin-bottom: 20px; Управляется .dashboard-section */
        }
    `;


    if (loading) return (
        <div style={{ padding: '20px' }}>
            <h2>Загрузка данных и анализ LLM для пользователя {user?.username}...</h2>
            <p>Это может занять 10-20 секунд...</p>
        </div>
    );

    if (error) return <div style={{ color: 'red', padding: '20px' }}>
        <h2>Ошибка при загрузке дашборда</h2>
        <p>{String(error)}</p>
    </div>;

    if (!dashboardData) return <div style={{ padding: '20px' }}>Данные не найдены.</div>;

    const { raw_data, analysis } = dashboardData;
    const { analysis_insights } = analysis;

    // (4) Стили для инсайтов
    const insightBoxStyle = {
        border: 'none', // (2) Убрали обводку
        borderRadius: '8px',
        padding: '15px',
        backgroundColor: UI_COLORS.itemBg, // (2) Контрастный фон
        flex: 1,
        boxShadow: 'none', // (2) Убрали тень
        // borderLeft остается в JSX
    };

    const expandedDayTransactionsData = expandedDay
        ? processedData.balanceHistory.find(d => d.date === expandedDay)
        : null;

    return (
        <div className="min-h-screen relative overflow-hidden">
            {/* Main Content */}
            <div style={{
                padding: '20px',
                paddingTop: '20px', // Без фиксированной шапки
                fontFamily: 'Arial, sans-serif',
                fontSize: '17px',
                marginLeft: '15%',
                marginRight: '15%',
                boxSizing: 'border-box',
                backgroundColor: UI_COLORS.pageBg, // (3) Фон страницы
            }}>
                <style>{styles}</style>
                <h1>Статистика финансов: {user?.full_name || user?.username}</h1>

                {/* --- (4) СЕЛЕКТОР ДАТ (Секция) --- */}
                <div className="dashboard-section" style={{
                    display: 'flex', gap: '20px', alignItems: 'center',
                    /* Убираем лишнее, т.к. .dashboard-section уже стилизован */
                }}>
                    <label>
                        Начало периода:
                        <input
                            type="date"
                            value={startDate}
                            onChange={(e) => setStartDate(e.target.value)}
                            style={{ marginLeft: '5px' }}
                        />
                    </label>
                    <label>
                        Конец периода:
                        <input
                            type="date"
                            value={endDate}
                            onChange={(e) => setEndDate(e.target.value)}
                            style={{ marginLeft: '5px' }}
                        />
                    </label>
                </div>

                {/* --- (4) ОБЩАЯ СУММА (Секция) --- */}
                <div className="dashboard-section">
                    <div className="net-worth-container">
                        <div>
                            <span className="net-worth-value">{formatCurrency(processedData.finalBalance)}</span>
                            <span className={`net-worth-change ${processedData.percentageChange >= 0 ? 'positive' : 'negative'}`}>
                                {processedData.percentageChange >= 0 ? '+' : ''}{processedData.percentageChange.toFixed(1)}%
                            </span>
                        </div>
                    </div>

                    <div
                        className="account-list-toggle"
                        onClick={() => setIsAccountListExpanded(!isAccountListExpanded)}
                        style={{ marginTop: '4px' }}
                    >
                        <span>Детализация по счетам</span>
                        <span className={`arrow ${isAccountListExpanded ? 'expanded' : ''}`}>▶</span>
                    </div>
                    <div className={`account-list-collapsible ${isAccountListExpanded ? 'expanded' : ''}`}>
                        {raw_data.accounts.length > 0 ? (
                            raw_data.accounts.map((account) => (
                                /* (1) Элемент списка счетов */
                                <div className="account-item" key={account.id}>
                                    <span className="account-name">{account.name} ({account.type})</span>
                                    <span className="account-balance">{formatCurrency(account.balance)} {account.currency}</span>
                                </div>
                            ))
                        ) : (
                            <p>Счета не найдены.</p>
                        )}
                    </div>
                </div>
                {/* --- КОНЕЦ БЛОКА --- */}


                {/* --- (4) ГРАФИК БАЛАНСА (Секция) --- */}
                <div className="dashboard-section">
                    <h2>Динамика общего баланса</h2>
                    <div style={{ width: '100%', height: 400, marginBottom: '20px', marginTop: '20px' }}>
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart
                                data={processedData.balanceHistory}
                                margin={{ top: 25, right: 10, left: 10, bottom: 0 }}
                            >
                                <defs>
                                    <linearGradient id="balanceGradient" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor={PALETTE.darkGreen} stopOpacity={0.8} />
                                        <stop offset="95%" stopColor={PALETTE.darkGreen} stopOpacity={0.1} />
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" stroke="#ddd" />

                                <XAxis
                                    dataKey="date"
                                    axisLine={false}
                                    tick={false}
                                />

                                <YAxis tickFormatter={(value) => formatCurrency(value)} stroke="#888" />
                                <Tooltip
                                    formatter={(value, name, props) => [formatCurrency(value), `Баланс (${props.payload.date})`]}
                                    contentStyle={{ backgroundColor: '#fff', border: '1px solid #ccc' }}
                                />
                                <Area
                                    type="monotone"
                                    dataKey="balance"
                                    stroke={PALETTE.darkerGreen}
                                    fill="url(#balanceGradient)"
                                />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* --- (4) ДЕТАЛИЗАЦИЯ ПО ДНЯМ (Секция) --- */}
                <div className="dashboard-section">
                    <div className="daily-breakdown-container">
                        {processedData.balanceHistory.map((day) => (
                            <div
                                key={day.date}
                                className={`day-square ${expandedDay === day.date ? 'active' : ''}`}
                                onClick={() => setExpandedDay(day.date === expandedDay ? null : day.date)}
                            >
                                <span className="day-square-date">{day.date.split('-')[2]}</span>
                                <span className="day-square-spending">
                                    {day.spending > 0 ? formatCurrency(day.spending) : '-'}
                                </span>
                            </div>
                        ))}
                    </div>

                    {/* Блок для транзакций дня */}
                    <div className={`expanded-day-transactions ${expandedDay ? 'expanded' : ''}`}>
                        {expandedDayTransactionsData && (
                            <>
                                <h3 style={{ marginTop: 0 }}>Транзакции за {expandedDay}</h3>
                                <div className="transaction-list expanded" style={{ maxHeight: '1000px', opacity: 1 }}>
                                    {expandedDayTransactionsData.transactions.length > 0 ?
                                        (expandedDayTransactionsData.transactions.map((tx, index) => {

                                            // --- НАЧАЛО ИЗМЕНЕНИЯ 1 (ЛОГИКА) ---
                                            const categoryName = categoryMap[tx.category_id];
                                            const commentText = tx.comment;

                                            let mainText = '';
                                            let subText = '';

                                            if (commentText) {
                                                mainText = commentText;
                                                subText = categoryName || ''; // Показываем категорию внизу, если она есть
                                            } else if (categoryName) {
                                                mainText = categoryName; // Если нет комментария, главный текст - категория
                                                subText = ''; // Нижняя строка пустая
                                            } else {
                                                mainText = (tx.type === 'income' ? 'Доход' : 'Расход');
                                                subText = ''; // Запасной вариант
                                            }

                                            const icon = tx.type === 'income' ? '💰' : '💸';
                                            const amountClass = tx.type === 'income' ? 'tx-amount-income' : 'tx-amount-expense';
                                            const amountPrefix = tx.type === 'income' ? '+' : '-';
                                            // --- КОНЕЦ ИЗМЕНЕНИЯ 1 (ЛОГИКА) ---

                                            return (
                                                // (2) Элемент транзакции
                                                <div className="transaction-item" key={tx.id || index}>
                                                    <div className="tx-details">
                                                        <span className="tx-main-text">
                                                            {icon} {mainText}
                                                        </span>
                                                        {subText && (
                                                            <span className="tx-sub-text">
                                                                {subText}
                                                            </span>
                                                        )}
                                                    </div>
                                                    <div className="tx-amount-container">
                                                        <span className={amountClass}>
                                                            {amountPrefix}{formatCurrency(tx.amount)}
                                                        </span>
                                                    </div>
                                                </div>
                                            );
                                        })) : (
                                            <p>Нет транзакций за этот день.</p>
                                        )
                                    }
                                </div>
                            </>
                        )}
                    </div>
                </div>

                {/* <hr style={{ borderColor: '#eee' }} /> Убираем, т.к. секции разделены */}

                {/* --- (4) ПРОГРЕСС БЮДЖЕТОВ (Секция) --- */}
                <div className="dashboard-section">
                    <h2>Расходы по Бюджетам (за период)</h2>
                    <div className="budget-progress-container">
                        {processedData.budgetProgress.length > 0 ? processedData.budgetProgress.map((budget) => (
                            <div
                                key={budget.category_id}
                                className="budget-item" // (4) Элемент бюджета
                                onClick={() => setExpandedBudgetId(budget.category_id === expandedBudgetId ? null : budget.category_id)}
                            >
                                <div className="budget-header">
                                    <span>{budget.name}</span>
                                    <span className="budget-amounts">{formatCurrency(budget.totalSpending)} / {formatCurrency(budget.monthly_limit)}</span>
                                </div>
                                <div className="budget-bar-container">
                                    <div
                                        className="budget-bar"
                                        style={{
                                            width: `${budget.percentage}%`,
                                            backgroundColor: budget.isOver ? '#e53e3e' : PALETTE.darkGreen
                                        }}
                                    ></div>
                                </div>
                                <div style={{ textAlign: 'right', fontSize: '0.8em', marginTop: '4px', color: budget.isOver ? '#e53e3e' : '#777' }}>
                                    {budget.percentageLabel}%
                                </div>

                                {/* Анимированный список транзакций */}
                                <div className={`transaction-list ${expandedBudgetId === budget.category_id ? 'expanded' : ''}`}>
                                    {budget.transactions.length > 0 ? (
                                        budget.transactions.map((tx, index) => {
                                            const categoryName = budget.name;
                                            const commentText = tx.comment;
                                            const mainText = commentText || categoryName;

                                            return (
                                                // (2) Элемент транзакции
                                                <div className="transaction-item" key={tx.id || index}>
                                                    <div className="tx-details">
                                                        <span className="tx-main-text">
                                                            💸 {mainText}
                                                        </span>
                                                    </div>
                                                    <div className="tx-amount-container">
                                                        <span className="tx-amount-expense">
                                                            -{formatCurrency(tx.amount)}
                                                        </span>
                                                    </div>
                                                </div>
                                            );
                                        })
                                    ) : (
                                        <p style={{ color: '#888' }}>Нет трат по этой категории в выбраном периоде.</p>
                                    )}
                                </div>
                            </div>
                        )) : (
                            <p>Бюджеты не установлены. Вы можете добавить их в боте в разделе "Счета" - "Бюджеты".</p>
                        )}
                    </div>
                </div>

                {/* <hr style={{ borderColor: '#eee' }} /> Убираем */}

                {/* --- (4) ОБЗОР ФИНАНСОВ (Секция) --- */}
                <div className="dashboard-section">
                    <h2>Обзор финансов (за выбранный период)</h2>

                    {/* ОБЩИЙ ВЕРТИКАЛЬНЫЙ КОНТЕЙНЕР */}
                    <div style={{ width: '100%', marginTop: '20px' }}>

                        {/* --- 1 РЯД --- */}
                        {/* (Увеличена высота до 400px и ширина до 100%) */}
                        <div style={{ display: 'flex', width: '100%', height: '400px', marginTop: '0px' }}>
                            <ResponsiveContainer width="50%" height="100%">
                                <div style={{ marginTop: '30px' }}>
                                    <h3 style={{ textAlign: 'center', whiteSpace: 'nowrap' }}>Структура расходов (Топ-10)</h3>
                                    <PieChart>
                                        <Pie
                                            data={processedData.donutChartData}
                                            dataKey="value"
                                            nameKey="name"
                                            cx="50%"
                                            cy="50%"
                                            innerRadius="45%"
                                            outerRadius="80%"
                                            fill="#8884d8"
                                            paddingAngle={2}
                                        >
                                            {processedData.donutChartData.map((entry, index) => (
                                                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                            ))}
                                        </Pie>
                                        <Legend
                                            layout="vertical"
                                            align="right"
                                            verticalAlign="middle"
                                            content={renderSortedLegend} // <- вот тут
                                        />
                                        <Tooltip formatter={(value) => formatCurrency(value)} contentStyle={{ backgroundColor: '#fff', border: '1px solid #ccc' }} />
                                    </PieChart>
                                </div>
                            </ResponsiveContainer>

                            {/* (4) Инсайт-бокс */}
                            <div style={{ ...insightBoxStyle, borderLeft: `5px solid ${PALETTE.darkGreen}`, marginTop: '30px', marginLeft: '30px' }}>
                                <h3 style={{ marginTop: 0, color: PALETTE.darkGreen }}>📊 Дисциплина</h3>
                                <p>{analysis_insights.discipline}</p>
                            </div>

                        </div>

                        {/* --- 2 РЯД --- */}
                        <div style={{ display: 'flex', flexWrap: 'wrap', width: '100%', height: '400px', marginTop: '80px' }}>

                            {/* --- График 50/30/20 --- */}
                            <ResponsiveContainer width="50%" height="100%">
                                <div>
                                    <h3 style={{ textAlign: 'center', whiteSpace: 'nowrap' }}>Бюджет (50/30/20)</h3>
                                    <PieChart>
                                        <Pie
                                            data={processedData.budget503020}
                                            dataKey="value"
                                            nameKey="name"
                                            cx="50%"
                                            cy="50%"
                                            innerRadius="45%"
                                            outerRadius="80%"
                                            fill="#8884d8"
                                            paddingAngle={2}
                                        >
                                            {processedData.budget503020.map((entry, index) => (
                                                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                            ))}
                                        </Pie>
                                        <Legend layout="vertical" align="right" verticalAlign="middle" iconSize={10} />
                                        <Tooltip formatter={(value) => formatCurrency(value)} contentStyle={{ backgroundColor: '#fff', border: '1px solid #ccc' }} />
                                    </PieChart>
                                </div>
                            </ResponsiveContainer>

                            {/* (4) Инсайт-бокс */}
                            <div style={{ ...insightBoxStyle, borderLeft: `5px solid ${PALETTE.teal}`, marginTop: '30px', marginLeft: '30px' }}>
                                <h3 style={{ marginTop: 0, color: PALETTE.teal }}>💡 Советы</h3>
                                <p>{analysis_insights.other}</p>
                            </div>

                        </div>

                        {/* --- 3 РЯД --- */}
                        <div style={{ display: 'flex', flexWrap: 'wrap', width: '100%', height: '350px', marginTop: '80px', marginBottom: '70px' }}>

                            {/* --- График Доходы vs Расходы (STACKED) --- */}
                            <ResponsiveContainer width="50%" height="100%">
                                <div style={{ marginTop: '30px' }}>
                                    <h3 style={{ textAlign: 'center', whiteSpace: 'nowrap' }}>Доходы vs Расходы</h3>
                                    <BarChart
                                        data={processedData.incomeVsExpense}
                                        margin={{ top: 20, right: 20, left: 20, bottom: 20 }}
                                    >
                                        <CartesianGrid strokeDasharray="3 3" stroke="#ddd" />
                                        <XAxis dataKey="name" stroke="#888" />
                                        <YAxis stroke="#888" tickFormatter={(value) => formatCurrency(value)} />
                                        <Tooltip formatter={(value) => formatCurrency(value)} contentStyle={{ backgroundColor: '#fff', border: '1px solid #ccc' }} />
                                        <Legend />

                                        {/* Стэк для Доходов */}
                                        {processedData.incomeCatKeys.map((key, index) => (
                                            <Bar
                                                key={key}
                                                dataKey={key}
                                                stackId="income"
                                                fill={COLORS[index % COLORS.length]} // Цвета из палитры
                                            />
                                        ))}

                                        {/* Отдельный бар для Расходов */}
                                        <Bar dataKey="Расходы" fill="#f56565" />

                                        {/* Отдельный бар для Баланса */}
                                        <Bar dataKey="Баланс" fill={PALETTE.teal} />
                                    </BarChart>
                                </div>
                            </ResponsiveContainer>

                            {/* (4) Инсайт-бокс */}
                            <div style={{ ...insightBoxStyle, borderLeft: `5px solid ${PALETTE.olive}`, marginTop: '30px', marginLeft: '30px' }}>
                                <h3 style={{ marginTop: 0, color: PALETTE.olive }}>💰 Здоровье сбережений</h3>
                                <p>{analysis_insights.savings_health}</p>
                            </div>

                        </div>

                    </div> {/* КОНЕЦ ОБЩЕГО ВЕРТИКАЛЬНОГО КОНТЕЙНЕРА */}
                </div> {/* КОНЕЦ СЕКЦИИ "ОБЗОР ФИНАНСОВ" */}

            </div> {/* КОНЕЦ Main Content */}
        </div> /* <-- Это закрывающий тег всего контейнера */
    );
}

export default StatisticsPage;