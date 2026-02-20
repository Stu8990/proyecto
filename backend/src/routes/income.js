const express = require('express')
const { PrismaClient } = require('@prisma/client')
const authMiddleware = require('../middleware/auth')

const router = express.Router()
const prisma = new PrismaClient()

// Todas las rutas requieren auth
router.use(authMiddleware)

// GET /api/income — fuentes de ingreso fijas
router.get('/', async (req, res) => {
    try {
        const sources = await prisma.incomeSource.findMany({
            where: { userId: req.userId, active: true },
            orderBy: { createdAt: 'asc' }
        })
        res.json(sources)
    } catch (err) {
        res.status(500).json({ error: 'Error al obtener ingresos' })
    }
})

// POST /api/income — crear fuente de ingreso
router.post('/', async (req, res) => {
    const { name, amount, isFixed = true } = req.body
    if (!name || amount === undefined) {
        return res.status(400).json({ error: 'Nombre y monto son requeridos' })
    }
    try {
        const source = await prisma.incomeSource.create({
            data: { name, amount: parseFloat(amount), isFixed, userId: req.userId }
        })
        res.status(201).json(source)
    } catch (err) {
        res.status(500).json({ error: 'Error al crear fuente de ingreso' })
    }
})

// PUT /api/income/:id — editar fuente
router.put('/:id', async (req, res) => {
    const { name, amount, isFixed, active } = req.body
    try {
        const source = await prisma.incomeSource.findFirst({
            where: { id: req.params.id, userId: req.userId }
        })
        if (!source) return res.status(404).json({ error: 'Fuente no encontrada' })

        const updated = await prisma.incomeSource.update({
            where: { id: req.params.id },
            data: {
                ...(name !== undefined && { name }),
                ...(amount !== undefined && { amount: parseFloat(amount) }),
                ...(isFixed !== undefined && { isFixed }),
                ...(active !== undefined && { active }),
            }
        })
        res.json(updated)
    } catch (err) {
        res.status(500).json({ error: 'Error al actualizar fuente' })
    }
})

// DELETE /api/income/:id
router.delete('/:id', async (req, res) => {
    try {
        const source = await prisma.incomeSource.findFirst({
            where: { id: req.params.id, userId: req.userId }
        })
        if (!source) return res.status(404).json({ error: 'Fuente no encontrada' })

        await prisma.incomeSource.delete({ where: { id: req.params.id } })
        res.json({ message: 'Fuente eliminada' })
    } catch (err) {
        res.status(500).json({ error: 'Error al eliminar fuente' })
    }
})

// GET /api/income/extras?month=&year= — ingresos extras del mes
router.get('/extras', async (req, res) => {
    const month = parseInt(req.query.month) || new Date().getMonth() + 1
    const year = parseInt(req.query.year) || new Date().getFullYear()
    try {
        const extras = await prisma.transaction.findMany({
            where: { userId: req.userId, type: 'income', month, year },
            orderBy: { date: 'desc' }
        })
        res.json(extras)
    } catch (err) {
        res.status(500).json({ error: 'Error al obtener extras' })
    }
})

// POST /api/income/extras — registrar ingreso extra
router.post('/extras', async (req, res) => {
    const { amount, description } = req.body
    if (!amount) return res.status(400).json({ error: 'Monto requerido' })
    const now = new Date()
    try {
        const extra = await prisma.transaction.create({
            data: {
                userId: req.userId,
                type: 'income',
                amount: parseFloat(amount),
                description: description || 'Ingreso extra',
                month: now.getMonth() + 1,
                year: now.getFullYear(),
            }
        })
        res.status(201).json(extra)
    } catch (err) {
        res.status(500).json({ error: 'Error al registrar ingreso extra' })
    }
})

module.exports = router
