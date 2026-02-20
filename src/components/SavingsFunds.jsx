import { useState } from 'react'
import { Plus, X, Minus, Settings } from 'lucide-react'
import { useFinance } from '../context/FinanceContext'
import { monthNames } from '../data/defaultData'

function DepositModal({ fund, onClose }) {
    const { addTransaction } = useFinance()
    const [amount, setAmount] = useState('')
    const [desc, setDesc] = useState('')
    const [type, setType] = useState('fund_deposit')

    const handleSubmit = (e) => {
        e.preventDefault()
        if (!amount || isNaN(+amount) || +amount <= 0) return
        addTransaction({
            fundId: fund.id,
            categoryId: null,
            type,
            amount: +amount,
            description: desc || (type === 'fund_deposit' ? `Aporte a ${fund.name}` : `Retiro de ${fund.name}: ${desc}`),
        })
        onClose()
    }

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal-sheet" onClick={e => e.stopPropagation()}>
                <div className="modal-handle" />
                <div className="flex items-center justify-between" style={{ marginBottom: 20 }}>
                    <div className="modal-title">{fund.icon} {fund.name}</div>
                    <button className="btn btn-ghost" onClick={onClose}><X size={20} /></button>
                </div>

                <div className="flex gap-2" style={{ marginBottom: 20 }}>
                    <button
                        className={`btn btn-sm ${type === 'fund_deposit' ? 'btn-primary' : 'btn-secondary'}`}
                        style={{ flex: 1 }}
                        onClick={() => setType('fund_deposit')}
                        type="button"
                        id="btn-type-deposit"
                    >
                        <Plus size={14} /> Aporte
                    </button>
                    <button
                        className={`btn btn-sm ${type === 'fund_withdrawal' ? 'btn-danger' : 'btn-secondary'}`}
                        style={{ flex: 1 }}
                        onClick={() => setType('fund_withdrawal')}
                        type="button"
                        id="btn-type-withdrawal"
                    >
                        <Minus size={14} /> Retiro
                    </button>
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
                            id="input-fund-amount"
                        />
                    </div>
                    {type === 'fund_withdrawal' && (
                        <div className="form-group">
                            <label className="form-label">Motivo del retiro</label>
                            <input
                                className="form-input"
                                placeholder="Ej: Cambio de aceite, llanta..."
                                value={desc}
                                onChange={e => setDesc(e.target.value)}
                                id="input-fund-desc"
                            />
                        </div>
                    )}
                    <button type="submit" className={`btn btn-full ${type === 'fund_deposit' ? 'btn-primary' : 'btn-danger'}`} id="btn-save-fund">
                        {type === 'fund_deposit' ? <><Plus size={16} /> Aportar al fondo</> : <><Minus size={16} /> Registrar retiro</>}
                    </button>
                </form>
            </div>
        </div>
    )
}

function EditTargetModal({ fund, onClose }) {
    const { updateFundTarget } = useFinance()
    const [target, setTarget] = useState(fund.targetMonthly.toString())

    const handleSubmit = (e) => {
        e.preventDefault()
        if (!target || isNaN(+target) || +target <= 0) return
        updateFundTarget(fund.id, +target)
        onClose()
    }

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal-sheet" onClick={e => e.stopPropagation()}>
                <div className="modal-handle" />
                <div className="modal-title" style={{ marginBottom: 20 }}>⚙️ Meta mensual — {fund.name}</div>
                <form onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label className="form-label">Meta de aporte mensual ($)</label>
                        <input
                            className="form-input"
                            type="number"
                            step="0.01"
                            min="1"
                            value={target}
                            onChange={e => setTarget(e.target.value)}
                            autoFocus
                            id="input-fund-target"
                        />
                    </div>
                    <button type="submit" className="btn btn-primary btn-full" id="btn-save-target">
                        Guardar meta
                    </button>
                </form>
            </div>
        </div>
    )
}

export default function SavingsFunds() {
    const { funds, monthTransactions, activeMonth } = useFinance()
    const [selectedFund, setSelectedFund] = useState(null)
    const [editingFund, setEditingFund] = useState(null)

    return (
        <div className="page" id="page-funds">
            <div className="page-header">
                <div>
                    <div className="page-title">Fondos 🏦</div>
                    <div className="page-subtitle">{monthNames[activeMonth.month - 1]} {activeMonth.year}</div>
                </div>
            </div>

            {/* Summary */}
            <div className="hero-card" style={{ marginBottom: 20 }}>
                <div className="hero-label">Total acumulado en fondos</div>
                <div className="hero-amount positive">
                    ${funds.reduce((s, f) => s + f.currentBalance, 0).toFixed(2)}
                </div>
                <div className="hero-sub">Distribuido en {funds.length} fondos de reserva</div>
                <div className="hero-row">
                    {funds.map(f => (
                        <div key={f.id} className="hero-stat">
                            <div className="hero-stat-value" style={{ color: f.color }}>${f.currentBalance.toFixed(0)}</div>
                            <div className="hero-stat-label">{f.icon} {f.name.split(' ')[0]}</div>
                        </div>
                    ))}
                </div>
            </div>

            {/* Fund Cards */}
            {funds.map(f => {
                const pct = Math.min(f.currentBalance / (f.targetMonthly * 3), 1)
                const monthDeposits = monthTransactions
                    .filter(t => t.fundId === f.id && t.type === 'fund_deposit')
                    .reduce((s, t) => s + t.amount, 0)
                const targetPct = f.targetMonthly > 0 ? Math.min(monthDeposits / f.targetMonthly, 1) : 0

                return (
                    <div key={f.id} className="fund-card">
                        <div className="fund-header">
                            <div className="fund-icon" style={{ background: `${f.color}22` }}>{f.icon}</div>
                            <div style={{ flex: 1 }}>
                                <div className="fund-title">{f.name}</div>
                                <div className="fund-desc">{f.description}</div>
                            </div>
                            <button
                                className="btn btn-ghost"
                                onClick={() => setEditingFund(f)}
                                id={`btn-edit-${f.id}`}
                            >
                                <Settings size={16} />
                            </button>
                        </div>

                        <div className="fund-balance" style={{ color: f.color }}>${f.currentBalance.toFixed(2)}</div>
                        <div className="fund-target">Meta mensual: ${f.targetMonthly}/mes</div>

                        {/* Savings bar (3-month goal) */}
                        <div style={{ marginTop: 12 }}>
                            <div className="flex justify-between text-xs text-muted" style={{ marginBottom: 4 }}>
                                <span>Acumulado (meta 3 meses)</span>
                                <span>{(pct * 100).toFixed(0)}%</span>
                            </div>
                            <div className="progress-bar-wrap" style={{ height: 8 }}>
                                <div className="progress-bar-fill" style={{ width: `${pct * 100}%`, background: f.color }} />
                            </div>
                        </div>

                        {/* Monthly contribution */}
                        <div style={{ marginTop: 10 }}>
                            <div className="flex justify-between text-xs text-muted" style={{ marginBottom: 4 }}>
                                <span>Aporte este mes</span>
                                <span>${monthDeposits.toFixed(0)} / ${f.targetMonthly}</span>
                            </div>
                            <div className="progress-bar-wrap" style={{ height: 5 }}>
                                <div className="progress-bar-fill" style={{ width: `${targetPct * 100}%`, background: targetPct >= 1 ? '#10b981' : '#eab308' }} />
                            </div>
                        </div>
                        {targetPct >= 1 && (
                            <div className="pill pill-green" style={{ marginTop: 8 }}>✅ Meta del mes cumplida</div>
                        )}

                        <div className="fund-actions">
                            <button
                                className="btn btn-primary btn-sm"
                                style={{ flex: 1 }}
                                onClick={() => setSelectedFund(f)}
                                id={`btn-manage-${f.id}`}
                            >
                                <Plus size={14} /> Gestionar
                            </button>
                        </div>
                    </div>
                )
            })}

            {/* Tip */}
            <div className="alert alert-info" style={{ marginTop: 8 }}>
                <span>💡</span>
                <span>Recomendación: reserva <strong>$40/mes</strong> para la moto y <strong>$80/mes</strong> para ahorro personal.</span>
            </div>

            {selectedFund && <DepositModal fund={selectedFund} onClose={() => setSelectedFund(null)} />}
            {editingFund && <EditTargetModal fund={editingFund} onClose={() => setEditingFund(null)} />}
        </div>
    )
}
