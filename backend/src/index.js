require('dotenv').config()
const express = require('express')
const cors = require('cors')

const authRoutes        = require('./routes/auth')
const incomeRoutes      = require('./routes/income')
const categoriesRoutes  = require('./routes/categories')
const transactionsRoutes = require('./routes/transactions')
const fundsRoutes       = require('./routes/funds')
const dashboardRoutes   = require('./routes/dashboard')

const app = express()
const PORT = process.env.PORT || 3001

// Middleware
app.use(cors({
    origin: [
        process.env.FRONTEND_URL || 'http://localhost:5173',
        'http://localhost:5173',
        'http://localhost:3000',
    ],
    credentials: true,
}))
app.use(express.json())

// Health check
app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() })
})

// Rutas
app.use('/api/auth',         authRoutes)
app.use('/api/income',       incomeRoutes)
app.use('/api/categories',   categoriesRoutes)
app.use('/api/transactions', transactionsRoutes)
app.use('/api/funds',        fundsRoutes)
app.use('/api/dashboard',    dashboardRoutes)

// 404
app.use((req, res) => {
    res.status(404).json({ error: `Ruta no encontrada: ${req.method} ${req.path}` })
})

// Error handler
app.use((err, req, res, next) => {
    console.error(err.stack)
    res.status(500).json({ error: 'Error interno del servidor' })
})

app.listen(PORT, () => {
    console.log(`\n🚀 Backend corriendo en http://localhost:${PORT}`)
    console.log(`📊 Health check: http://localhost:${PORT}/api/health`)
    console.log(`🗄️  DB Studio:    npx prisma studio (en /backend)\n`)
})
