const express = require('express')
const { PrismaClient } = require('@prisma/client')
const authMiddleware = require('../middleware/auth')

const router = express.Router()
const prisma = new PrismaClient()

router.use(authMiddleware)

// GET /api/funds
router.get('/', async (req, res) => {
    try {
        const funds = await prisma.fund.findMany({
            where: { userId: req.userId },
            orderBy: { createdAt: 'asc' }
        })
        res.json(funds)
    } catch (err) {
        res.status(500).json({ error: 'Error al obtener fondos' })
    }
})

// POST /api/funds — crear fondo
router.post('/', async (req, res) => {
    const { name, targetMonthly, color, icon } = req.body
    if (!name) return res.status(400).json({ error: 'Nombre requerido' })
    try {
        const fund = await prisma.fund.create({
            data: {
                name,
                targetMonthly: parseFloat(targetMonthly) || 0,
                color: color || '#10b981',
                icon: icon || '💰',
                userId: req.userId,
            }
        })
        res.status(201).json(fund)
    } catch (err) {
        res.status(500).json({ error: 'Error al crear fondo' })
    }
})

// PUT /api/funds/:id — editar meta
router.put('/:id', async (req, res) => {
    const { name, targetMonthly, color, icon } = req.body
    try {
        const fund = await prisma.fund.findFirst({
            where: { id: req.params.id, userId: req.userId }
        })
        if (!fund) return res.status(404).json({ error: 'Fondo no encontrado' })

        const updated = await prisma.fund.update({
            where: { id: req.params.id },
            data: {
                ...(name !== undefined && { name }),
                ...(targetMonthly !== undefined && { targetMonthly: parseFloat(targetMonthly) }),
                ...(color !== undefined && { color }),
                ...(icon !== undefined && { icon }),
            }
        })
        res.json(updated)
    } catch (err) {
        res.status(500).json({ error: 'Error al actualizar fondo' })
    }
})

// GET /api/funds/:id/history — historial de aportes y retiros
router.get('/:id/history', async (req, res) => {
    try {
        const fund = await prisma.fund.findFirst({
            where: { id: req.params.id, userId: req.userId }
        })
        if (!fund) return res.status(404).json({ error: 'Fondo no encontrado' })

        const history = await prisma.transaction.findMany({
            where: {
                userId: req.userId,
                fundId: req.params.id,
                type: { in: ['fund_deposit', 'fund_withdrawal'] }
            },
            orderBy: { date: 'desc' }
        })
        res.json({ fund, history })
    } catch (err) {
        res.status(500).json({ error: 'Error al obtener historial' })
    }
})

// POST /api/funds/:id/deposit — aportar al fondo
router.post('/:id/deposit', async (req, res) => {
    const { amount, description } = req.body
    if (!amount || parseFloat(amount) <= 0) {
        return res.status(400).json({ error: 'Monto debe ser mayor a 0' })
    }
    try {
        const fund = await prisma.fund.findFirst({
            where: { id: req.params.id, userId: req.userId }
        })
        if (!fund) return res.status(404).json({ error: 'Fondo no encontrado' })

        const now = new Date()
        const [tx, updatedFund] = await prisma.$transaction([
            prisma.transaction.create({
                data: {
                    userId: req.userId,
                    fundId: req.params.id,
                    type: 'fund_deposit',
                    amount: parseFloat(amount),
                    description: description || `Aporte a ${fund.name}`,
                    month: now.getMonth() + 1,
                    year: now.getFullYear(),
                }
            }),
            prisma.fund.update({
                where: { id: req.params.id },
                data: {
                    currentBalance: { increment: parseFloat(amount) },
                    totalSaved: { increment: parseFloat(amount) },
                }
            })
        ])
        res.status(201).json({ transaction: tx, fund: updatedFund })
    } catch (err) {
        res.status(500).json({ error: 'Error al realizar aporte' })
    }
})

// POST /api/funds/:id/withdraw — retirar del fondo
router.post('/:id/withdraw', async (req, res) => {
    const { amount, description } = req.body
    if (!amount || parseFloat(amount) <= 0) {
        return res.status(400).json({ error: 'Monto debe ser mayor a 0' })
    }
    try {
        const fund = await prisma.fund.findFirst({
            where: { id: req.params.id, userId: req.userId }
        })
        if (!fund) return res.status(404).json({ error: 'Fondo no encontrado' })
        if (fund.currentBalance < parseFloat(amount)) {
            return res.status(400).json({ error: 'Saldo insuficiente en el fondo' })
        }

        const now = new Date()
        const [tx, updatedFund] = await prisma.$transaction([
            prisma.transaction.create({
                data: {
                    userId: req.userId,
                    fundId: req.params.id,
                    type: 'fund_withdrawal',
                    amount: parseFloat(amount),
                    description: description || `Retiro de ${fund.name}`,
                    month: now.getMonth() + 1,
                    year: now.getFullYear(),
                }
            }),
            prisma.fund.update({
                where: { id: req.params.id },
                data: {
                    currentBalance: { decrement: parseFloat(amount) },
                }
            })
        ])
        res.status(201).json({ transaction: tx, fund: updatedFund })
    } catch (err) {
        res.status(500).json({ error: 'Error al realizar retiro' })
    }
})

module.exports = router
