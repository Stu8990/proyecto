import { useState } from 'react'
import { Plus, X, TrendingUp } from 'lucide-react'
import { useFinance } from '../context/FinanceContext'
import { monthNames } from '../data/defaultData'

function AddExtraModal({ onClose }) {
    const { addExtra } = useFinance()
    const [amount, setAmount] = useState('')
    const [desc, setDesc] = useState('')

    const handleSubmit = (e) => {
        e.preventDefault()
        if (!amount || isNaN(+amount) || +amount <= 0) return
        addExtra({ amount: +amount, description: desc || 'Ingreso extra' })
        onClose()
    }

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal-sheet" onClick={e => e.stopPropagation()}>
                <div className="modal-handle" />
                <div className="flex items-center justify-between" style={{ marginBottom: 20 }}>
                    <div className="modal-title">💵 Ingreso Extra</div>
                    <button className="btn btn-ghost" onClick={onClose}><X size={20} /></button>
                </div>
                <form onSubmit={handleSubmit}>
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
                            id="input-extra-amount"
                        />
                    </div>
                    <div className="form-group">
                        <label className="form-label">Descripción</label>
                        <input
                            className="form-input"
                            placeholder="Ej: Trabajo freelance, reparación..."
                            value={desc}
                            onChange={e => setDesc(e.target.value)}
                            id="input-extra-desc"
                        />
                    </div>
                    <button type="submit" className="btn btn-primary btn-full" id="btn-save-extra">
                        <Plus size={16} /> Registrar ingreso
                    </button>
                </form>
            </div>
        </div>
    )
}

export default function Income() {
    const { incomeSources, totalIncome, totalFixedIncome, monthExtras, totalExtras, activeMonth } = useFinance()
    const [showModal, setShowModal] = useState(false)

    return (
        <div className="page" id="page-income">
            <div className="page-header">
                <div>
                    <div className="page-title">Ingresos 💵</div>
                    <div className="page-subtitle">{monthNames[activeMonth.month - 1]} {activeMonth.year}</div>
                </div>
                <button className="btn btn-primary btn-sm" onClick={() => setShowModal(true)} id="btn-add-extra">
                    <Plus size={16} /> Extra
                </button>
            </div>

            {/* Total Card */}
            <div className="hero-card" style={{ marginBottom: 20 }}>
                <div className="hero-label">Total ingresos del mes</div>
                <div className="hero-amount positive">${totalIncome.toFixed(2)}</div>
                {totalExtras > 0 && (
                    <div className="hero-sub">Incluye ${totalExtras.toFixed(2)} en extras 🎉</div>
                )}
                <div className="hero-row">
                    <div className="hero-stat">
                        <div className="hero-stat-value text-green">${totalFixedIncome.toFixed(0)}</div>
                        <div className="hero-stat-label">Fijos</div>
                    </div>
                    <div className="hero-stat">
                        <div className="hero-stat-value" style={{ color: '#06b6d4' }}>${totalExtras.toFixed(0)}</div>
                        <div className="hero-stat-label">Extras</div>
                    </div>
                </div>
            </div>

            {/* Fixed Sources */}
            <div className="section-title">Fuentes fijas</div>
            <div className="card">
                {incomeSources.map(s => (
                    <div key={s.id} className="expense-row">
                        <div className="expense-icon" style={{ background: 'rgba(16,185,129,0.15)' }}>{s.icon}</div>
                        <div className="expense-info">
                            <div className="expense-name">{s.name}</div>
                            <div className="expense-sub">Mensual fijo</div>
                        </div>
                        <div className="expense-amount text-green">${s.amount.toFixed(2)}</div>
                    </div>
                ))}
            </div>

            {/* Extras */}
            <div className="section-title">Extras este mes</div>
            {monthExtras.length === 0 ? (
                <div className="card">
                    <div className="empty-state">
                        <div className="empty-emoji">🤷</div>
                        <div className="empty-title">Sin ingresos extras aún</div>
                        <div className="empty-sub">Tocá "+ Extra" para registrar uno</div>
                    </div>
                </div>
            ) : (
                <div className="card">
                    {monthExtras.map(e => (
                        <div key={e.id} className="expense-row">
                            <div className="expense-icon" style={{ background: 'rgba(6,182,212,0.15)' }}>✨</div>
                            <div className="expense-info">
                                <div className="expense-name">{e.description}</div>
                                <div className="expense-sub">{new Date(e.date).toLocaleDateString('es-ES')}</div>
                            </div>
                            <div className="expense-amount" style={{ color: '#06b6d4' }}>+${e.amount.toFixed(2)}</div>
                        </div>
                    ))}
                </div>
            )}

            {/* Tip */}
            <div className="alert alert-info" style={{ marginTop: 16 }}>
                <TrendingUp size={16} />
                <span>Con tus ingresos actuales y gastos fijos ($456.60), te quedan <strong>$263.40</strong> disponibles para gasolina, fondos y ahorro.</span>
            </div>

            {showModal && <AddExtraModal onClose={() => setShowModal(false)} />}
        </div>
    )
}
