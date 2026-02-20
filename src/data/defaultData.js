// Default financial data pre-loaded with user's real numbers
export const defaultData = {
    incomeSources: [
        { id: '1', name: 'Sueldo base', amount: 470, isFixed: true, icon: '💼' },
        { id: '2', name: 'Ingreso adicional', amount: 250, isFixed: true, icon: '📊' },
    ],
    categories: [
        { id: 'c1', name: 'Moto (cuota)', type: 'fixed', budget: 116.60, icon: '🛵', color: '#f97316' },
        { id: 'c2', name: 'Arriendo', type: 'fixed', budget: 117.00, icon: '🏠', color: '#8b5cf6' },
        { id: 'c3', name: 'Garage', type: 'fixed', budget: 25.00, icon: '🔑', color: '#6366f1' },
        { id: 'c4', name: 'Servicios básicos', type: 'fixed', budget: 25.00, icon: '💡', color: '#eab308' },
        { id: 'c5', name: 'Bar de la ofi', type: 'fixed', budget: 15.00, icon: '☕', color: '#78716c' },
        { id: 'c6', name: 'Alimentación', type: 'fixed', budget: 80.00, icon: '🍽️', color: '#22c55e' },
        { id: 'c7', name: 'Gym', type: 'fixed', budget: 35.00, icon: '💪', color: '#ef4444' },
        { id: 'c8', name: 'Suscripciones digitales', type: 'fixed', budget: 43.00, icon: '📱', color: '#06b6d4' },
        { id: 'c9', name: 'Gasolina', type: 'variable', budget: 60.00, icon: '⛽', color: '#f59e0b' },
    ],
    funds: [
        { id: 'f1', name: 'Reserva Moto', targetMonthly: 40, currentBalance: 0, icon: '🔧', color: '#f97316', description: 'Aceite, llantas, mantenimiento' },
        { id: 'f2', name: 'Ahorro Personal', targetMonthly: 80, currentBalance: 0, icon: '💰', color: '#10b981', description: 'Meta de ahorro mensual' },
    ],
}

export const getCurrentMonth = () => {
    const now = new Date()
    return { month: now.getMonth() + 1, year: now.getFullYear() }
}

export const monthNames = [
    'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
    'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'
]

export const getTotalIncome = (incomeSources) =>
    incomeSources.reduce((sum, s) => sum + s.amount, 0)

export const getTotalFixed = (categories) =>
    categories.filter(c => c.type === 'fixed').reduce((sum, c) => sum + c.budget, 0)
