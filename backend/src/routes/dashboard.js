const express = require('express')
const { PrismaClient } = require('@prisma/client')
const authMiddleware = require('../middleware/auth')

const router = express.Router()
const prisma = new PrismaClient()

router.use(authMiddleware)

// GET /api/dashboard?month=&year=
router.get('/', async (req, res) => {
    const month = parseInt(req.query.month) || new Date().getMonth() + 1
    const year = parseInt(req.query.year) || new Date().getFullYear()

    try {
        // Datos del mes actual
        const [incomeSources, categories, funds, monthTransactions] = await Promise.all([
            prisma.incomeSource.findMany({ where: { userId: req.userId, active: true } }),
            prisma.expenseCategory.findMany({ where: { userId: req.userId } }),
            prisma.fund.findMany({ where: { userId: req.userId } }),
            prisma.transaction.findMany({
                where: { userId: req.userId, month, year },
                include: { category: true }
            })
        ])

        // Ingresos fijos
        const totalFixedIncome = incomeSources.reduce((s, i) => s + i.amount, 0)

        // Ingresos extras del mes
        const extras = monthTransactions.filter(t => t.type === 'income')
        const totalExtras = extras.reduce((s, t) => s + t.amount, 0)
        const totalIncome = totalFixedIncome + totalExtras

        // Gastos fijos (budget de categorías tipo 'fixed')
        const fixedCategories = categories.filter(c => c.type === 'fixed')
        const totalFixedExpenses = fixedCategories.reduce((s, c) => s + c.budget, 0)

        // Gastos variables reales (transacciones tipo 'expense' de categorías 'variable')
        const expenseTransactions = monthTransactions.filter(t => t.type === 'expense')
        const totalVariableSpent = expenseTransactions
            .filter(t => t.category?.type === 'variable')
            .reduce((s, t) => s + t.amount, 0)

        // Aportes a fondos
        const fundDeposits = monthTransactions.filter(t => t.type === 'fund_deposit')
        const totalFundDeposits = fundDeposits.reduce((s, t) => s + t.amount, 0)

        const totalExpenses = totalFixedExpenses + totalVariableSpent
        const balance = totalIncome - totalExpenses - totalFundDeposits
        const savingsRate = totalIncome > 0 ? totalFundDeposits / totalIncome : 0

        // Gastos por categoría
        const expensesByCategory = categories.map(cat => {
            const spent = expenseTransactions
                .filter(t => t.categoryId === cat.id)
                .reduce((s, t) => s + t.amount, 0)
            const budgetUsed = cat.type === 'fixed' ? cat.budget : spent
            return {
                ...cat,
                spent: cat.type === 'fixed' ? cat.budget : spent,
                budget: cat.budget,
                overBudget: spent > cat.budget,
            }
        })

        // Alertas
        const alerts = []
        categories.forEach(cat => {
            const spent = expenseTransactions
                .filter(t => t.categoryId === cat.id)
                .reduce((s, t) => s + t.amount, 0)
            if (cat.type === 'variable' && spent > cat.budget) {
                alerts.push({
                    type: 'warning',
                    message: `⚠️ ${cat.name} superó el presupuesto ($${spent.toFixed(2)} de $${cat.budget.toFixed(2)})`,
                    categoryId: cat.id
                })
            }
        })

        funds.forEach(fund => {
            const depositedThisMonth = fundDeposits
                .filter(t => t.fundId === fund.id)
                .reduce((s, t) => s + t.amount, 0)
            if (depositedThisMonth === 0) {
                alerts.push({
                    type: 'reminder',
                    message: `⚠️ Sin aporte a "${fund.name}" este mes`,
                    fundId: fund.id
                })
            } else if (depositedThisMonth >= fund.targetMonthly) {
                alerts.push({
                    type: 'success',
                    message: `✅ Meta de "${fund.name}" alcanzada este mes`,
                    fundId: fund.id
                })
            }
        })

        if (savingsRate >= 0.2) {
            alerts.push({ type: 'success', message: `✅ Ahorro del ${(savingsRate * 100).toFixed(0)}% este mes` })
        }

        // Proyecciones de ahorro (3, 6, 12 meses)
        const avgMonthlyDeposit = funds.reduce((s, f) => s + f.targetMonthly, 0)
        const projections = {
            '3m': funds.map(f => ({
                id: f.id,
                name: f.name,
                projected: f.currentBalance + f.targetMonthly * 3
            })),
            '6m': funds.map(f => ({
                id: f.id,
                name: f.name,
                projected: f.currentBalance + f.targetMonthly * 6
            })),
            '12m': funds.map(f => ({
                id: f.id,
                name: f.name,
                projected: f.currentBalance + f.targetMonthly * 12
            }))
        }

        res.json({
            month,
            year,
            totalIncome,
            totalFixedIncome,
            totalExtras,
            totalFixedExpenses,
            totalVariableSpent,
            totalExpenses,
            totalFundDeposits,
            balance,
            savingsRate: parseFloat(savingsRate.toFixed(4)),
            expensesByCategory,
            funds,
            extras,
            alerts,
            projections,
        })
    } catch (err) {
        console.error(err)
        res.status(500).json({ error: 'Error al calcular dashboard' })
    }
})

module.exports = router
