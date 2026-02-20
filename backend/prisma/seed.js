const { PrismaClient } = require('@prisma/client')
const bcrypt = require('bcryptjs')

const prisma = new PrismaClient()

async function main() {
    console.log('🌱 Ejecutando seed...')

    // Crear usuario demo
    const hashed = await bcrypt.hash('demo1234', 10)
    const user = await prisma.user.upsert({
        where: { email: 'demo@finanzas.com' },
        update: {},
        create: {
            name: 'Usuario Demo',
            email: 'demo@finanzas.com',
            password: hashed,
        }
    })
    console.log(`✅ Usuario creado: ${user.email}`)

    // Fuentes de ingreso
    const incomeSources = [
        { name: 'Sueldo base', amount: 470, isFixed: true },
        { name: 'Ingreso adicional', amount: 250, isFixed: true },
    ]
    for (const source of incomeSources) {
        await prisma.incomeSource.create({ data: { ...source, userId: user.id } })
    }
    console.log(`✅ ${incomeSources.length} fuentes de ingreso creadas`)

    // Categorías de gasto
    const categories = [
        { name: 'Moto (cuota)',           type: 'fixed',    budget: 116.60, icon: '🛵', color: '#f59e0b' },
        { name: 'Arriendo',               type: 'fixed',    budget: 117.00, icon: '🏠', color: '#3b82f6' },
        { name: 'Garage',                 type: 'fixed',    budget: 25.00,  icon: '🔑', color: '#8b5cf6' },
        { name: 'Servicios básicos',      type: 'fixed',    budget: 25.00,  icon: '💡', color: '#f97316' },
        { name: 'Bar de la ofi',          type: 'fixed',    budget: 15.00,  icon: '☕', color: '#a16207' },
        { name: 'Alimentación',           type: 'fixed',    budget: 80.00,  icon: '🍽️', color: '#10b981' },
        { name: 'Gym',                    type: 'fixed',    budget: 35.00,  icon: '💪', color: '#ef4444' },
        { name: 'Suscripciones digitales',type: 'fixed',    budget: 43.00,  icon: '📱', color: '#6366f1' },
        { name: 'Gasolina',               type: 'variable', budget: 60.00,  icon: '⛽', color: '#06b6d4' },
    ]
    for (const cat of categories) {
        await prisma.expenseCategory.create({ data: { ...cat, userId: user.id } })
    }
    console.log(`✅ ${categories.length} categorías creadas`)

    // Fondos
    const funds = [
        { name: 'Reserva Moto',   targetMonthly: 40.00, icon: '🔧', color: '#f59e0b' },
        { name: 'Ahorro Personal', targetMonthly: 80.00, icon: '💰', color: '#10b981' },
    ]
    for (const fund of funds) {
        await prisma.fund.create({ data: { ...fund, userId: user.id } })
    }
    console.log(`✅ ${funds.length} fondos creados`)

    console.log('\n🎉 Seed completado!')
    console.log('   Email: demo@finanzas.com')
    console.log('   Password: demo1234')
}

main()
    .catch((e) => { console.error(e); process.exit(1) })
    .finally(async () => { await prisma.$disconnect() })
