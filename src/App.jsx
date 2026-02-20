import { useState } from 'react'
import { FinanceProvider } from './context/FinanceContext'
import NavBar from './components/NavBar'
import Dashboard from './components/Dashboard'
import Income from './components/Income'
import Expenses from './components/Expenses'
import SavingsFunds from './components/SavingsFunds'
import History from './components/History'

export default function App() {
    const [activeTab, setActiveTab] = useState('dashboard')

    const renderPage = () => {
        switch (activeTab) {
            case 'dashboard': return <Dashboard />
            case 'income': return <Income />
            case 'expenses': return <Expenses />
            case 'funds': return <SavingsFunds />
            case 'history': return <History />
            default: return <Dashboard />
        }
    }

    return (
        <FinanceProvider>
            <div className="app-container">
                {renderPage()}
                <NavBar active={activeTab} onChange={setActiveTab} />
            </div>
        </FinanceProvider>
    )
}
