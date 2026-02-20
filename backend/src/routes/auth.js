const express = require('express')
const bcrypt = require('bcryptjs')
const jwt = require('jsonwebtoken')
const { PrismaClient } = require('@prisma/client')
const authMiddleware = require('../middleware/auth')

const router = express.Router()
const prisma = new PrismaClient()
const JWT_SECRET = process.env.JWT_SECRET || 'fallback_secret'

const signToken = (userId) => jwt.sign({ userId }, JWT_SECRET, { expiresIn: '30d' })

// POST /api/auth/register
router.post('/register', async (req, res) => {
    const { name, email, password } = req.body
    if (!name || !email || !password) {
        return res.status(400).json({ error: 'Nombre, email y contraseña son requeridos' })
    }
    try {
        const existing = await prisma.user.findUnique({ where: { email } })
        if (existing) return res.status(409).json({ error: 'El email ya está registrado' })

        const hashed = await bcrypt.hash(password, 10)
        const user = await prisma.user.create({
            data: { name, email, password: hashed }
        })
        const token = signToken(user.id)
        res.status(201).json({ token, user: { id: user.id, name: user.name, email: user.email } })
    } catch (err) {
        res.status(500).json({ error: 'Error al registrar usuario' })
    }
})

// POST /api/auth/login
router.post('/login', async (req, res) => {
    const { email, password } = req.body
    if (!email || !password) {
        return res.status(400).json({ error: 'Email y contraseña son requeridos' })
    }
    try {
        const user = await prisma.user.findUnique({ where: { email } })
        if (!user) return res.status(401).json({ error: 'Credenciales inválidas' })

        const valid = await bcrypt.compare(password, user.password)
        if (!valid) return res.status(401).json({ error: 'Credenciales inválidas' })

        const token = signToken(user.id)
        res.json({ token, user: { id: user.id, name: user.name, email: user.email } })
    } catch (err) {
        res.status(500).json({ error: 'Error al iniciar sesión' })
    }
})

// GET /api/auth/me
router.get('/me', authMiddleware, async (req, res) => {
    try {
        const user = await prisma.user.findUnique({
            where: { id: req.userId },
            select: { id: true, name: true, email: true, createdAt: true }
        })
        if (!user) return res.status(404).json({ error: 'Usuario no encontrado' })
        res.json(user)
    } catch (err) {
        res.status(500).json({ error: 'Error al obtener usuario' })
    }
})

module.exports = router
