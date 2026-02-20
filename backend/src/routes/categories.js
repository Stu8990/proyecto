const express = require('express')
const { PrismaClient } = require('@prisma/client')
const authMiddleware = require('../middleware/auth')

const router = express.Router()
const prisma = new PrismaClient()

router.use(authMiddleware)

// GET /api/categories
router.get('/', async (req, res) => {
    try {
        const categories = await prisma.expenseCategory.findMany({
            where: { userId: req.userId },
            orderBy: { name: 'asc' }
        })
        res.json(categories)
    } catch (err) {
        res.status(500).json({ error: 'Error al obtener categorías' })
    }
})

// POST /api/categories
router.post('/', async (req, res) => {
    const { name, type, budget, color, icon } = req.body
    if (!name || !type || budget === undefined) {
        return res.status(400).json({ error: 'Nombre, tipo y presupuesto son requeridos' })
    }
    if (!['fixed', 'variable', 'fund'].includes(type)) {
        return res.status(400).json({ error: 'Tipo inválido: debe ser fixed, variable o fund' })
    }
    try {
        const cat = await prisma.expenseCategory.create({
            data: {
                name, type,
                budget: parseFloat(budget),
                color: color || '#6366f1',
                icon: icon || '📦',
                userId: req.userId
            }
        })
        res.status(201).json(cat)
    } catch (err) {
        res.status(500).json({ error: 'Error al crear categoría' })
    }
})

// PUT /api/categories/:id
router.put('/:id', async (req, res) => {
    const { name, type, budget, color, icon } = req.body
    try {
        const cat = await prisma.expenseCategory.findFirst({
            where: { id: req.params.id, userId: req.userId }
        })
        if (!cat) return res.status(404).json({ error: 'Categoría no encontrada' })

        const updated = await prisma.expenseCategory.update({
            where: { id: req.params.id },
            data: {
                ...(name !== undefined && { name }),
                ...(type !== undefined && { type }),
                ...(budget !== undefined && { budget: parseFloat(budget) }),
                ...(color !== undefined && { color }),
                ...(icon !== undefined && { icon }),
            }
        })
        res.json(updated)
    } catch (err) {
        res.status(500).json({ error: 'Error al actualizar categoría' })
    }
})

// DELETE /api/categories/:id
router.delete('/:id', async (req, res) => {
    try {
        const cat = await prisma.expenseCategory.findFirst({
            where: { id: req.params.id, userId: req.userId }
        })
        if (!cat) return res.status(404).json({ error: 'Categoría no encontrada' })

        await prisma.expenseCategory.delete({ where: { id: req.params.id } })
        res.json({ message: 'Categoría eliminada' })
    } catch (err) {
        res.status(500).json({ error: 'Error al eliminar categoría' })
    }
})

module.exports = router
