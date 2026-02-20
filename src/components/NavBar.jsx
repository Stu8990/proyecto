import { Home, TrendingUp, Receipt, PiggyBank, History } from 'lucide-react'

const tabs = [
    { id: 'dashboard', label: 'Inicio', icon: Home },
    { id: 'income', label: 'Ingresos', icon: TrendingUp },
    { id: 'expenses', label: 'Gastos', icon: Receipt },
    { id: 'funds', label: 'Fondos', icon: PiggyBank },
    { id: 'history', label: 'Historial', icon: History },
]

export default function NavBar({ active, onChange }) {
    return (
        <nav className="nav-bar">
            {tabs.map(({ id, label, icon: Icon }) => (
                <button
                    key={id}
                    className={`nav-item ${active === id ? 'active' : ''}`}
                    onClick={() => onChange(id)}
                    id={`nav-${id}`}
                >
                    <span className="nav-icon">
                        <Icon size={20} />
                    </span>
                    {label}
                </button>
            ))}
        </nav>
    )
}
