import { ChevronLeft, ChevronRight, Plus, AlertTriangle, CheckCircle, Info } from 'lucide-react'
import { useFinance } from '../context/FinanceContext'
import { monthNames } from '../data/defaultData'
import { useState } from 'react'

// Simple SVG Donut Chart
function DonutChart({ data }) {
    const total = data.reduce((s, d) => s + d.value, 0)
    if (total === 0) return null

    const size = 120
    const radius = 50
    const cx = size / 2
    const cy = size / 2
    const circumference = 2 * Math.PI * radius

    let cumulative = 0
    const slices = data.map((d) => {
        const pct = d.value / total
        const dash = pct * circumference
        const offset = circumference - cumulative * circumference
        cumulative += pct
        return { ...d, dash, offset, pct }
    })

    return (
        <div className="chart-wrap">
            <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="rate-circle">
                <circle cx={cx} cy={cy} r={radius} fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="16" />
                {slices.map((s, i) => (
                    <circle
                        key={i}
                        cx={cx} cy={cy} r={radius}
                        fill="none"
                        stroke={s.color}
                        strokeWidth="16"
                        strokeDasharray={`${s.dash} ${circumference - s.dash}`}
                        strokeDashoffset={s.offset}
                        strokeLinecap="butt"
                        style={{ transition: 'stroke-dasharray 0.8s ease' }}
                    />
                ))}
                <text x={cx} y={cy - 6} textAnchor="middle" fill="white" fontSize="14" fontWeight="800">
                    ${total.toFixed(0)}
                </text>
                <text x={cx} y={cy + 10} textAnchor="middle" fill="#94a3b8" fontSize="9">
                    gastos
                </text>
            </svg>
            <div className="chart-legend">
                {slices.slice(0, 5).map((s, i) => (
                    <div key={i} className="legend-item">
                        <div className="legend-dot" style={{ background: s.color }} />
                        <span className="legend-name">{s.label}</span>
                        <span className="legend-pct">{(s.pct * 100).toFixed(0)}%</span>
                    </div>
                ))}
            </div>
        </div>
    )
}

// Savings Rate Circle
function SavingsRateCircle({ rate }) {
    const r = 38
    const circ = 2 * Math.PI * r
    const fill = Math.min(rate, 1) * circ
    const color = rate >= 0.2 ? '#10b981' : rate >= 0.1 ? '#eab308' : '#ef4444'

    return (
        <svg width="90" height="90" viewBox="0 0 90 90">
            <circle cx="45" cy="45" r={r} fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="8" />
            <circle
                cx="45" cy="45" r={r}
                fill="none"
                stroke={color}
                strokeWidth="8"
                strokeDasharray={`${fill} ${circ - fill}`}
                strokeDashoffset={circ * 0.25}
                strokeLinecap="round"
                style={{ transition: 'stroke-dasharray 1s ease' }}
            />
            <text x="45" y="42" textAnchor="middle" fill="white" fontSize="14" fontWeight="800">
                {(rate * 100).toFixed(0)}%
            </text>
            <text x="45" y="56" textAnchor="middle" fill="#94a3b8" fontSize="9">ahorro</text>
        </svg>
    )
}

export default function Dashboard() {
    const {
        totalIncome, totalFixedExpenses, totalVariableSpent, totalFundDeposits,
        balance, activeMonth, setActiveMonth, funds, categories, totalSpentByCategory,
        totalExtras
    } = useFinance()

    const changeMonth = (dir) => {
        setActiveMonth(prev => {
            let { month, year } = prev
            month += dir
            if (month > 12) { month = 1; year++ }
            if (month < 1) { month = 12; year-- }
            return { month, year }
        })
    }

    const totalSpent = totalFixedExpenses + totalVariableSpent + totalFundDeposits
    const savingsRate = totalIncome > 0 ? Math.max(0, (totalIncome - totalFixedExpenses - totalVariableSpent) / totalIncome) : 0

    // Donut data
    const donutData = categories
        .filter(c => {
            const spent = c.type === 'variable' ? totalSpentByCategory(c.id) : c.budget
            return spent > 0
        })
        .map(c => ({
            label: c.name,
            value: c.type === 'variable' ? totalSpentByCategory(c.id) : c.budget,
            color: c.color,
        }))
        .sort((a, b) => b.value - a.value)

    // Alerts
    const alerts = []
    categories.filter(c => c.type === 'variable').forEach(c => {
        const spent = totalSpentByCategory(c.id)
        if (spent > c.budget) alerts.push({ type: 'warning', msg: `${c.icon} ${c.name}: superaste el presupuesto ($${spent.toFixed(0)} de $${c.budget})` })
    })
    funds.forEach(f => {
        if (f.currentBalance < f.targetMonthly * 0.5) alerts.push({ type: 'info', msg: `${f.icon} ${f.name}: falta aporte este mes. Meta: $${f.targetMonthly}/mes` })
    })
    if (balance >= 0 && savingsRate >= 0.1) alerts.push({ type: 'success', msg: `💪 ¡Cerrando bien el mes! Tasa de ahorro: ${(savingsRate * 100).toFixed(0)}%` })

    return (
        <div className="page" id="page-dashboard">
            {/* Header */}
            <div className="page-header">
                <div>
                    <div className="page-title">MisFinanzas 💰</div>
                    <div className="page-subtitle">Resumen del mes</div>
                </div>
                <div className="month-selector">
                    <button onClick={() => changeMonth(-1)} id="btn-prev-month"><ChevronLeft size={16} /></button>
                    <span className="month-name">
                        {monthNames[activeMonth.month - 1].slice(0, 3)} {activeMonth.year}
                    </span>
                    <button onClick={() => changeMonth(1)} id="btn-next-month"><ChevronRight size={16} /></button>
                </div>
            </div>

            {/* Hero Balance Card */}
            <div className="hero-card">
                <div className="hero-label">Balance disponible</div>
                <div className={`hero-amount ${balance >= 0 ? 'positive' : 'negative'}`}>
                    {balance < 0 ? '-' : ''}${Math.abs(balance).toFixed(2)}
                </div>
                <div className="hero-sub">
                    {balance >= 0
                        ? `Superávit después de gastos y fondos`
                        : `⚠️ Déficit — revisá tus gastos variables`}
                </div>
                <div className="hero-row">
                    <div className="hero-stat">
                        <div className="hero-stat-value text-green">${totalIncome.toFixed(0)}</div>
                        <div className="hero-stat-label">Ingresos</div>
                    </div>
                    <div className="hero-stat">
                        <div className="hero-stat-value text-red">${(totalFixedExpenses + totalVariableSpent).toFixed(0)}</div>
                        <div className="hero-stat-label">Gastos</div>
                    </div>
                    <div className="hero-stat">
                        <div className="hero-stat-value" style={{ color: '#8b5cf6' }}>${totalFundDeposits.toFixed(0)}</div>
                        <div className="hero-stat-label">Fondos</div>
                    </div>
                </div>
            </div>

            {/* Alerts */}
            {alerts.map((a, i) => (
                <div key={i} className={`alert alert-${a.type}`}>
                    {a.type === 'warning' && <AlertTriangle size={16} />}
                    {a.type === 'success' && <CheckCircle size={16} />}
                    {a.type === 'info' && <Info size={16} />}
                    <span>{a.msg}</span>
                </div>
            ))}

            {/* Savings Rate & Funds */}
            <div className="section-title">Fondos de reserva</div>
            <div className="scroll-row">
                {funds.map(f => {
                    const pct = Math.min(f.currentBalance / (f.targetMonthly * 3), 1)
                    return (
                        <div key={f.id} className="scroll-card">
                            <div style={{ fontSize: 24, marginBottom: 6 }}>{f.icon}</div>
                            <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 2 }}>{f.name}</div>
                            <div style={{ fontSize: 20, fontWeight: 800, color: f.color }}>${f.currentBalance.toFixed(0)}</div>
                            <div style={{ fontSize: 11, color: '#64748b', marginBottom: 6 }}>meta ${f.targetMonthly}/mes</div>
                            <div className="progress-bar-wrap">
                                <div className="progress-bar-fill" style={{ width: `${pct * 100}%`, background: f.color }} />
                            </div>
                        </div>
                    )
                })}
                <div className="scroll-card" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minWidth: 100 }}>
                    <SavingsRateCircle rate={savingsRate} />
                </div>
            </div>

            {/* Donut Chart */}
            {donutData.length > 0 && (
                <>
                    <div className="section-title">Distribución de gastos</div>
                    <div className="card">
                        <DonutChart data={donutData} />
                    </div>
                </>
            )}

            {/* Quick Stats */}
            <div className="section-title">Proyección de ahorro</div>
            <div className="card">
                {[3, 6, 12].map(months => {
                    const fundTotal = funds.reduce((s, f) => s + f.currentBalance + f.targetMonthly * months, 0)
                    return (
                        <div key={months} className="expense-row">
                            <div className="expense-icon" style={{ background: 'rgba(139,92,246,0.15)' }}>📅</div>
                            <div className="expense-info">
                                <div className="expense-name">En {months} meses</div>
                                <div className="expense-sub">Fondos acumulados estimados</div>
                            </div>
                            <div className="expense-amount" style={{ color: '#8b5cf6' }}>${fundTotal.toFixed(0)}</div>
                        </div>
                    )
                })}
            </div>
        </div>
    )
}
