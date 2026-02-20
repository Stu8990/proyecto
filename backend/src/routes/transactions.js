const express = require('express')
const { PrismaClient } = require('@prisma/client')
const authMiddleware = require('../middleware/auth')

const router = express.Router()
const prisma = new PrismaClient()

router.use(authMiddleware)

// GET /api/transactions?month=&year=&category=
router.get('/', async (req, res) => {
    const month = parseInt(req.query.month) || new Date().getMonth() + 1
    const year = parseInt(req.query.year) || new Date().getFullYear()
    const categoryId = req.query.category || undefined

    try {
        const transactions = await prisma.transaction.findMany({
            where: {
                userId: req.userId,
                month,
                year,
                ...(categoryId && { categoryId }),
            },
            include: { category: true },
            orderBy: { date: 'desc' }
        })
        res.json(transactions)
    } catch (err) {
        res.status(500).json({ error: 'Error al obtener transacciones' })
    }
})

// GET /api/transactions/summary?month=&year=
router.get('/summary', async (req, res) => {
    const month = parseInt(req.query.month) || new Date().getMonth() + 1
    const year = parseInt(req.query.year) || new Date().getFullYear()

    try {
        const transactions = await prisma.transaction.findMany({
            where: { userId: req.userId, month, year },
            include: { category: true }
        })

        const totalIncome = transactions
            .filter(t => t.type === 'income')
            .reduce((s, t) => s + t.amount, 0)

        const totalExpenses = transactions
            .filter(t => t.type === 'expense')
            .reduce((s, t) => s + t.amount, 0)

        const totalFundDeposits = transactions
            .filter(t => t.type === 'fund_deposit')
            .reduce((s, t) => s + t.amount, 0)

        const byCategory = {}
        transactions
            .filter(t => t.type === 'expense' && t.category)
            .forEach(t => {
                const key = t.categoryId
                if (!byCategory[key]) {
                    byCategory[key] = { category: t.category, total: 0, count: 0 }
                }
                byCategory[key].total += t.amount
                byCategory[key].count++
            })

        res.json({
            month, year,
            totalIncome,
            totalExpenses,
            totalFundDeposits,
            balance: totalIncome - totalExpenses - totalFundDeposits,
            byCategory: Object.values(byCategory),
            count: transactions.length
        })
    } catch (err) {
        res.status(500).json({ error: 'Error al calcular resumen' })
    }
})

// POST /api/transactions
router.post('/', async (req, res) => {
    const { categoryId, fundId, type, amount, description, date, isRecurring } = req.body
    if (!type || amount === undefined) {
        return res.status(400).json({ error: 'Tipo y monto son requeridos' })
    }
    const validTypes = ['income', 'expense', 'fund_deposit', 'fund_withdrawal']
    if (!validTypes.includes(type)) {
        return res.status(400).json({ error: `Tipo inválido. Debe ser: ${validTypes.join(', ')}` })
    }

    const txDate = date ? new Date(date) : new Date()

    try {
        const tx = await prisma.transaction.create({
            data: {
                userId: req.userId,
                categoryId: categoryId || null,
                fundId: fundId || null,
                type,
                amount: parseFloat(amount),
                description: description || '',
                date: txDate,
                month: txDate.getMonth() + 1,
                year: txDate.getFullYear(),
                isRecurring: isRecurring || false,
            },
            include: { category: true }
        })

        // Actualizar balance del fondo si aplica
        if (type === 'fund_deposit' && fundId) {
            await prisma.fund.update({
                where: { id: fundId },
                data: {
                    currentBalance: { increment: parseFloat(amount) },
                    totalSaved: { increment: parseFloat(amount) },
                }
            })
        }
        if (type === 'fund_withdrawal' && fundId) {
            const fund = await prisma.fund.findUnique({ where: { id: fundId } })
            if (fund) {
                const newBalance = Math.max(0, fund.currentBalance - parseFloat(amount))
                await prisma.fund.update({
                    where: { id: fundId },
                    data: { currentBalance: newBalance }
                })
            }
        }

        res.status(201).json(tx)
    } catch (err) {
        res.status(500).json({ error: 'Error al registrar transacción' })
    }
})

// PUT /api/transactions/:id
router.put('/:id', async (req, res) => {
    const { amount, description, date, categoryId } = req.body
    try {
        const tx = await prisma.transaction.findFirst({
            where: { id: req.params.id, userId: req.userId }
        })
        if (!tx) return res.status(404).json({ error: 'Transacción no encontrada' })

        const updated = await prisma.transaction.update({
            where: { id: req.params.id },
            data: {
                ...(amount !== undefined && { amount: parseFloat(amount) }),
                ...(description !== undefined && { description }),
                ...(date !== undefined && { date: new Date(date) }),
                ...(categoryId !== undefined && { categoryId }),
            },
            include: { category: true }
        })
        res.json(updated)
    } catch (err) {
        res.status(500).json({ error: 'Error al actualizar transacción' })
    }
})

// DELETE /api/transactions/:id
router.delete('/:id', async (req, res) => {
    try {
        const tx = await prisma.transaction.findFirst({
            where: { id: req.params.id, userId: req.userId }
        })
        if (!tx) return res.status(404).json({ error: 'Transacción no encontrada' })

        await prisma.transaction.delete({ where: { id: req.params.id } })
        res.json({ message: 'Transacción eliminada' })
    } catch (err) {
        res.status(500).json({ error: 'Error al eliminar transacción' })
    }
})

module.exports = router
