// API Service Layer — Ready for Claude Code backend integration
// When backend is ready, set VITE_API_URL in .env and all calls will route there.
// During development without backend, uses localStorage via FinanceContext.

const API_BASE = import.meta.env.VITE_API_URL || null

const request = async (path, options = {}) => {
    if (!API_BASE) return null // offline mode — use local state
    const token = localStorage.getItem('auth_token')
    const res = await fetch(`${API_BASE}${path}`, {
        headers: {
            'Content-Type': 'application/json',
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        ...options,
    })
    if (!res.ok) throw new Error(`API error ${res.status}`)
    return res.json()
}

// Auth
export const login = (email, password) =>
    request('/api/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) })

export const register = (name, email, password) =>
    request('/api/auth/register', { method: 'POST', body: JSON.stringify({ name, email, password }) })

// Dashboard
export const getDashboard = (month, year) =>
    request(`/api/dashboard?month=${month}&year=${year}`)

// Income
export const getIncomeSources = () => request('/api/income')
export const addIncomeSource = (data) => request('/api/income', { method: 'POST', body: JSON.stringify(data) })

export const getExtras = (month, year) => request(`/api/income/extras?month=${month}&year=${year}`)
export const addExtra = (data) => request('/api/income/extras', { method: 'POST', body: JSON.stringify(data) })

// Transactions
export const getTransactions = (month, year, categoryId) =>
    request(`/api/transactions?month=${month}&year=${year}${categoryId ? `&category=${categoryId}` : ''}`)

export const addTransaction = (data) =>
    request('/api/transactions', { method: 'POST', body: JSON.stringify(data) })

export const deleteTransaction = (id) =>
    request(`/api/transactions/${id}`, { method: 'DELETE' })

// Funds
export const getFunds = () => request('/api/funds')
export const depositToFund = (fundId, amount, description) =>
    request(`/api/funds/${fundId}/deposit`, { method: 'POST', body: JSON.stringify({ amount, description }) })
export const withdrawFromFund = (fundId, amount, description) =>
    request(`/api/funds/${fundId}/withdraw`, { method: 'POST', body: JSON.stringify({ amount, description }) })
export const updateFund = (fundId, data) =>
    request(`/api/funds/${fundId}`, { method: 'PUT', body: JSON.stringify(data) })

export const isBackendConnected = () => Boolean(API_BASE)
