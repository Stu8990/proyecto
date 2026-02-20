import { useState } from 'react'
import { Plus, X } from 'lucide-react'
import { useFinance } from '../context/FinanceContext'
import { monthNames } from '../data/defaultData'

function AddExpenseModal({ onClose }) {
    const { categories, addTransaction, activeMonth } = useFinance()
    const variableCats = categories.filter(c => c.type === 'variable')

    const [catId, setCatId] = useState(variableCats[0]?.id || '')
    const [amount, setAmount] = useState('')
    const [desc, setDesc] = useState('')

    const handleSubmit = (e) => {
        e.preventDefault()
        if (!amount || !catId || isNaN(+amount) || +amount <= 0) return
        const cat = categories.find(c => c.id === catId)
        addTransaction({
            categoryId: catId,
            type: 'expense',
            amount: +amount,
            description: desc || cat.name,
        })
        onClose()
    }

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal-sheet" onClick={e => e.stopPropagation()}>
                <div className="modal-handle" />
                <div className="flex items-center justify-between" style={{ marginBottom: 20 }}>
                    <div className="modal-title">⛽ Registrar Gasto</div>
                    <button className="btn btn-ghost" onClick={onClose}><X size={20} /></button>
                </div>
                <form onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label className="form-label">Categoría variable</label>
                        <select className="form-select" value={catId} onChange={e => setCatId(e.target.value)} id="select-category">
                            {variableCats.map(c => (
                                <option key={c.id} value={c.id}>{c.icon} {c.name} (presupuesto ${c.budget})</option>
                            ))}
                        </select>
                    </div>
                    <div className="form-group">
                        <label className="form-label">Monto ($)</label>
                        <input
                            className="form-input"
                            type="number"
                            placeholder="0.00"
                            step="0.01"
                            min="0"
                            value={amount}
                            onChange={e => setAmount(e.target.value)}
                            autoFocus
                            id="input-expense-amount"
                        />
                    </div>
                    <div className="form-group">
                        <label className="form-label">Descripción (opcional)</label>
                        <input
                            className="form-input"
                            placeholder="Ej: Full tanque, carga parcial..."
                            value={desc}
                            onChange={e => setDesc(e.target.value)}
                            id="input-expense-desc"
                        />
                    </div>
                    <button type="submit" className="btn btn-primary btn-full" id="btn-save-expense">
                        <Plus size={16} /> Registrar gasto
                    </button>
                </form>
            </div>
        </div>
    )
}

export default function Expenses() {
    const { categories, totalSpentByCategory, totalFixedExpenses, totalVariableSpent, activeMonth } = useFinance()
    const [showModal, setShowModal] = useState(false)

    const fixedCats = categories.filter(c => c.type === 'fixed')
    const variableCats = categories.filter(c => c.type === 'variable')

    const totalExpenses = totalFixedExpenses + totalVariableSpent

    return (
        <div className="page" id="page-expenses">
            <div className="page-header">
                <div>
                    <div className="page-title">Gastos 📋</div>
                    <div className="page-subtitle">{monthNames[activeMonth.month - 1]} {activeMonth.year}</div>
                </div>
                <button className="btn btn-primary btn-sm" onClick={() => setShowModal(true)} id="btn-add-expense">
                    <Plus size={16} /> Variable
                </button>
            </div>

            {/* Total */}
            <div className="card card-gradient" style={{ marginBottom: 4 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                        <div style={{ fontSize: 12, color: '#94a3b8', marginBottom: 4, textTransform: 'uppercase', letterSpacing: 1 }}>Total del mes</div>
                        <div style={{ fontSize: 32, fontWeight: 800, color: '#ef4444' }}>${totalExpenses.toFixed(2)}</div>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                        <div style={{ fontSize: 12, color: '#94a3b8' }}>Fijos</div>
                        <div style={{ fontSize: 18, fontWeight: 700 }}>${totalFixedExpenses.toFixed(0)}</div>
                        <div style={{ fontSize: 12, color: '#94a3b8', marginTop: 4 }}>Variables</div>
                        <div style={{ fontSize: 18, fontWeight: 700, color: '#f59e0b' }}>${totalVariableSpent.toFixed(0)}</div>
                    </div>
                </div>
            </div>

            {/* Fixed Expenses */}
            <div className="section-title">Gastos fijos</div>
            <div className="card">
                {fixedCats.map(c => (
                    <div key={c.id} className="expense-row">
                        <div className="expense-icon" style={{ background: `${c.color}22` }}>{c.icon}</div>
                        <div className="expense-info">
                            <div className="expense-name">{c.name}</div>
                            <div className="expense-sub">Débito automático mensual</div>
                        </div>
                        <div className="expense-amount" style={{ color: c.color }}>${c.budget.toFixed(2)}</div>
                    </div>
                ))}
            </div>

            {/* Variable Expenses */}
            <div className="section-title">Gastos variables</div>
            {variableCats.map(c => {
                const spent = totalSpentByCategory(c.id)
                const pct = Math.min(spent / c.budget, 1)
                const over = spent > c.budget
                const barColor = over ? '#ef4444' : pct > 0.75 ? '#eab308' : '#10b981'

                return (
                    <div key={c.id} className="fund-card">
                        <div className="fund-header">
                            <div className="fund-icon" style={{ background: `${c.color}22` }}>{c.icon}</div>
                            <div style={{ flex: 1 }}>
                                <div className="fund-title">{c.name}</div>
                                <div className="fund-desc">Presupuesto: ${c.budget}/mes</div>
                            </div>
                            <div>
                                <div style={{ fontSize: 22, fontWeight: 800, color: over ? '#ef4444' : c.color }}>${spent.toFixed(2)}</div>
                                {over && <div className="pill pill-red" style={{ float: 'right', marginTop: 4 }}>¡Excedido!</div>}
                                {!over && <div className="pill pill-green" style={{ float: 'right', marginTop: 4 }}>OK</div>}
                            </div>
                        </div>
                        <div className="progress-bar-wrap" style={{ height: 8 }}>
                            <div className="progress-bar-fill" style={{ width: `${pct * 100}%`, background: barColor }} />
                        </div>
                        <div className="flex justify-between" style={{ marginTop: 6 }}>
                            <span className="text-xs text-muted">${spent.toFixed(0)} gastado</span>
                            <span className="text-xs text-muted">${Math.max(0, c.budget - spent).toFixed(0)} restante</span>
                        </div>
                    </div>
                )
            })}

            {showModal && <AddExpenseModal onClose={() => setShowModal(false)} />}
        </div>
    )
}
