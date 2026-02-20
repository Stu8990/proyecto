import { createContext, useContext, useState, useEffect } from 'react'
import { defaultData, getCurrentMonth } from '../data/defaultData'

const FinanceContext = createContext(null)

const STORAGE_KEY = 'misfinanzas_data'

const loadFromStorage = () => {
    try {
        const stored = localStorage.getItem(STORAGE_KEY)
        if (stored) return JSON.parse(stored)
    } catch (e) { /* ignore */ }
    return null
}

const saveToStorage = (data) => {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
    } catch (e) { /* ignore */ }
}

export function FinanceProvider({ children }) {
    const [incomeSources, setIncomeSources] = useState(() => {
        const stored = loadFromStorage()
        return stored?.incomeSources ?? defaultData.incomeSources
    })
    const [categories, setCategories] = useState(() => {
        const stored = loadFromStorage()
        return stored?.categories ?? defaultData.categories
    })
    const [funds, setFunds] = useState(() => {
        const stored = loadFromStorage()
        return stored?.funds ?? defaultData.funds
    })
    const [transactions, setTransactions] = useState(() => {
        const stored = loadFromStorage()
        return stored?.transactions ?? []
    })
    const [extras, setExtras] = useState(() => {
        const stored = loadFromStorage()
        return stored?.extras ?? []
    })
    const [activeMonth, setActiveMonth] = useState(getCurrentMonth)

    // Persist to localStorage on every change
    useEffect(() => {
        saveToStorage({ incomeSources, categories, funds, transactions, extras })
    }, [incomeSources, categories, funds, transactions, extras])

    // ---- Calculated values ----
    const totalFixedIncome = incomeSources.reduce((s, i) => s + i.amount, 0)
    const monthExtras = extras.filter(e => e.month === activeMonth.month && e.year === activeMonth.year)
    const totalExtras = monthExtras.reduce((s, e) => s + e.amount, 0)
    const totalIncome = totalFixedIncome + totalExtras

    const monthTransactions = transactions.filter(
        t => t.month === activeMonth.month && t.year === activeMonth.year
    )

    const totalSpentByCategory = (catId) =>
        monthTransactions.filter(t => t.categoryId === catId && t.type === 'expense')
            .reduce((s, t) => s + t.amount, 0)

    const totalFixedExpenses = categories
        .filter(c => c.type === 'fixed')
        .reduce((s, c) => s + c.budget, 0)

    const totalVariableSpent = categories
        .filter(c => c.type === 'variable')
        .reduce((s, c) => s + totalSpentByCategory(c.id), 0)

    const totalFundDeposits = monthTransactions
        .filter(t => t.type === 'fund_deposit')
        .reduce((s, t) => s + t.amount, 0)

    const balance = totalIncome - totalFixedExpenses - totalVariableSpent - totalFundDeposits

    // ---- Actions ----
    const addTransaction = (tx) => {
        const newTx = {
            id: Date.now().toString(),
            ...tx,
            month: activeMonth.month,
            year: activeMonth.year,
            date: new Date().toISOString(),
        }
        setTransactions(prev => [newTx, ...prev])

        if (tx.type === 'fund_deposit') {
            setFunds(prev => prev.map(f =>
                f.id === tx.fundId ? { ...f, currentBalance: f.currentBalance + tx.amount } : f
            ))
        }
        if (tx.type === 'fund_withdrawal') {
            setFunds(prev => prev.map(f =>
                f.id === tx.fundId ? { ...f, currentBalance: Math.max(0, f.currentBalance - tx.amount) } : f
            ))
        }
    }

    const addExtra = (extra) => {
        setExtras(prev => [{
            id: Date.now().toString(),
            ...extra,
            month: activeMonth.month,
            year: activeMonth.year,
            date: new Date().toISOString()
        }, ...prev])
    }

    const updateFundTarget = (fundId, newTarget) => {
        setFunds(prev => prev.map(f => f.id === fundId ? { ...f, targetMonthly: newTarget } : f))
    }

    const updateCategory = (catId, updates) => {
        setCategories(prev => prev.map(c => c.id === catId ? { ...c, ...updates } : c))
    }

    return (
        <FinanceContext.Provider value={{
            incomeSources,
            categories,
            funds,
            transactions,
            extras,
            monthTransactions,
            monthExtras,
            activeMonth,
            setActiveMonth,
            totalIncome,
            totalFixedIncome,
            totalExtras,
            totalFixedExpenses,
            totalVariableSpent,
            totalFundDeposits,
            balance,
            totalSpentByCategory,
            addTransaction,
            addExtra,
            updateFundTarget,
            updateCategory,
            setFunds,
            setIncomeSources,
        }}>
            {children}
        </FinanceContext.Provider>
    )
}

export const useFinance = () => {
    const ctx = useContext(FinanceContext)
    if (!ctx) throw new Error('useFinance must be used within FinanceProvider')
    return ctx
}
