import { useState } from 'react'
import { useFinance } from '../context/FinanceContext'
import { monthNames } from '../data/defaultData'

export default function History() {
    const { transactions, extras, categories, funds, activeMonth, monthTransactions, monthExtras } = useFinance()

    const allItems = [
        ...monthTransactions.map(t => {
            const cat = categories.find(c => c.id === t.categoryId)
            const fund = funds.find(f => f.id === t.fundId)
            return {
                ...t,
                icon: cat?.icon || fund?.icon || '💸',
                label: t.description || cat?.name || fund?.name || 'Transacción',
                color: t.type === 'income' ? '#10b981'
                    : t.type === 'fund_deposit' ? '#8b5cf6'
                        : t.type === 'fund_withdrawal' ? '#f97316'
                            : '#ef4444',
                sign: t.type === 'income' || t.type === 'fund_withdrawal' ? '+' : '-',
                typeLabel: t.type === 'income' ? 'income'
                    : t.type === 'fund_deposit' || t.type === 'fund_withdrawal' ? 'fund'
                        : 'expense',
            }
        }),
        ...monthExtras.map(e => ({
            ...e,
            icon: '✨',
            label: e.description || 'Ingreso extra',
            color: '#06b6d4',
            sign: '+',
            typeLabel: 'income',
        })),
    ].sort((a, b) => new Date(b.date) - new Date(a.date))

    const totalIn = allItems.filter(i => i.sign === '+').reduce((s, i) => s + i.amount, 0)
    const totalOut = allItems.filter(i => i.sign === '-').reduce((s, i) => s + i.amount, 0)

    return (
        <div className="page" id="page-history">
            <div className="page-header">
                <div>
                    <div className="page-title">Historial 📊</div>
                    <div className="page-subtitle">{monthNames[activeMonth.month - 1]} {activeMonth.year}</div>
                </div>
            </div>

            {/* Summary */}
            <div className="card card-gradient" style={{ marginBottom: 16 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <div>
                        <div style={{ fontSize: 11, color: '#94a3b8', marginBottom: 2 }}>ENTRADAS</div>
                        <div style={{ fontSize: 20, fontWeight: 800, color: '#10b981' }}>+${totalIn.toFixed(2)}</div>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                        <div style={{ fontSize: 11, color: '#94a3b8', marginBottom: 2 }}>SALIDAS</div>
                        <div style={{ fontSize: 20, fontWeight: 800, color: '#ef4444' }}>-${totalOut.toFixed(2)}</div>
                    </div>
                </div>
                <div style={{ marginTop: 12, paddingTop: 12, borderTop: '1px solid rgba(255,255,255,0.08)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontSize: 13, color: '#94a3b8' }}>Neto del mes</span>
                    <span style={{ fontWeight: 800, fontSize: 18, color: totalIn - totalOut >= 0 ? '#10b981' : '#ef4444' }}>
                        {totalIn - totalOut >= 0 ? '+' : ''}{(totalIn - totalOut).toFixed(2)}
                    </span>
                </div>
            </div>

            {/* Transaction List */}
            {allItems.length === 0 ? (
                <div className="card">
                    <div className="empty-state">
                        <div className="empty-emoji">📭</div>
                        <div className="empty-title">Sin movimientos este mes</div>
                        <div className="empty-sub">Registrá gastos o ingresos extras para verlos acá</div>
                    </div>
                </div>
            ) : (
                <div className="card">
                    {allItems.map((item, i) => (
                        <div key={item.id || i} className="tx-item">
                            <div className="tx-icon" style={{ background: `${item.color}22` }}>{item.icon}</div>
                            <div className="tx-info">
                                <div className="tx-name">{item.label}</div>
                                <div className="tx-date">{new Date(item.date).toLocaleDateString('es-ES', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })}</div>
                            </div>
                            <div className={`tx-amount ${item.typeLabel}`} style={{ color: item.color }}>
                                {item.sign}${item.amount.toFixed(2)}
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Fixed expenses note */}
            <div className="alert alert-info" style={{ marginTop: 16 }}>
                <span>ℹ️</span>
                <span>Los <strong>gastos fijos</strong> ($456.60) no se registran como transacciones individuales, ya que son automáticos cada mes.</span>
            </div>
        </div>
    )
}
