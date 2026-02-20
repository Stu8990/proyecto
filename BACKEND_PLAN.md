# 🏦 Personal Finance App — Backend Plan (para Claude Code)

> Plan técnico para el backend REST API. El frontend React ya está armado y consume estos endpoints.

---

## Stack Recomendado

- **Runtime**: Node.js con Express **o** Python con FastAPI (lo que prefieras)
- **DB**: PostgreSQL (recomendado) o SQLite para empezar local
- **Auth**: JWT (simple, sin OAuth por ahora)
- **ORM**: Prisma (Node) o SQLAlchemy (Python)

---

## Estructura de Base de Datos

### Tabla `users`
```sql
id          UUID PRIMARY KEY
name        VARCHAR
email       VARCHAR UNIQUE
password    VARCHAR (bcrypt)
created_at  TIMESTAMP
```

### Tabla `income_sources` (fuentes de ingreso)
```sql
id          UUID PRIMARY KEY
user_id     UUID FK → users
name        VARCHAR          -- "Sueldo principal", "Ingreso adicional"
amount      DECIMAL(10,2)
is_fixed    BOOLEAN          -- true = fijo, false = ocasional
active      BOOLEAN DEFAULT true
created_at  TIMESTAMP
```

### Tabla `expense_categories` (categorías)
```sql
id          UUID PRIMARY KEY
user_id     UUID FK → users
name        VARCHAR          -- "Moto", "Arriendo", "Gasolina"
type        ENUM('fixed', 'variable', 'fund')
budget      DECIMAL(10,2)    -- presupuesto mensual
color       VARCHAR          -- color para gráficos
icon        VARCHAR          -- emoji o nombre de ícono
```

### Tabla `transactions` (el corazón del sistema)
```sql
id            UUID PRIMARY KEY
user_id       UUID FK → users
category_id   UUID FK → expense_categories
type          ENUM('income', 'expense', 'fund_deposit', 'fund_withdrawal')
amount        DECIMAL(10,2)
description   VARCHAR
date          DATE
month         INTEGER         -- 1-12 para filtros rápidos
year          INTEGER
is_recurring  BOOLEAN DEFAULT false
created_at    TIMESTAMP
```

### Tabla `funds` (fondos de reserva y ahorro)
```sql
id            UUID PRIMARY KEY
user_id       UUID FK → users
name          VARCHAR         -- "Fondo Moto", "Ahorro Personal"
target_monthly DECIMAL(10,2) -- meta de aporte mensual
current_balance DECIMAL(10,2)
total_saved   DECIMAL(10,2)
color         VARCHAR
icon          VARCHAR
created_at    TIMESTAMP
```

### Tabla `monthly_budgets` (presupuesto por mes)
```sql
id            UUID PRIMARY KEY
user_id       UUID FK → users
month         INTEGER
year          INTEGER
total_income  DECIMAL(10,2)
total_expenses DECIMAL(10,2)
total_saved   DECIMAL(10,2)
notes         TEXT
UNIQUE(user_id, month, year)
```

---

## Endpoints REST API

### Auth
```
POST   /api/auth/register
POST   /api/auth/login
POST   /api/auth/refresh
GET    /api/auth/me
```

### Ingresos
```
GET    /api/income                    → lista de fuentes de ingreso
POST   /api/income                    → crear fuente
PUT    /api/income/:id                → editar fuente
DELETE /api/income/:id                → eliminar
GET    /api/income/extras?month=&year= → ingresos extras del mes
POST   /api/income/extras             → registrar ingreso extra
```

### Categorías de Gasto
```
GET    /api/categories                → todas las categorías del user
POST   /api/categories                → crear categoría
PUT    /api/categories/:id            → editar (cambiar presupuesto, etc.)
DELETE /api/categories/:id
```

### Transacciones
```
GET    /api/transactions?month=&year=&category= → listar con filtros
POST   /api/transactions              → registrar gasto/ingreso
PUT    /api/transactions/:id
DELETE /api/transactions/:id
GET    /api/transactions/summary?month=&year=   → resumen mensual
```

### Fondos (Reserva Moto + Ahorro)
```
GET    /api/funds                     → todos los fondos
POST   /api/funds                     → crear fondo
PUT    /api/funds/:id                 → editar meta
GET    /api/funds/:id/history         → historial de aportes/retiros
POST   /api/funds/:id/deposit         → aportar al fondo
POST   /api/funds/:id/withdraw        → retirar del fondo (con motivo)
```

### Dashboard / Resumen
```
GET    /api/dashboard?month=&year=    → todos los datos del mes
  Response: {
    totalIncome, totalExpenses, balance,
    expensesByCategory: [...],
    funds: [...],
    alerts: [...],           ← cuando se supera presupuesto
    savingsRate: 0.xx,       ← % de ahorro
    projections: { 3m, 6m, 12m }
  }
```

---

## Datos Iniciales (Seed) — Pre-cargados del usuario

```json
{
  "income_sources": [
    { "name": "Sueldo base", "amount": 470, "is_fixed": true },
    { "name": "Ingreso adicional", "amount": 250, "is_fixed": true }
  ],
  "categories": [
    { "name": "Moto (cuota)", "type": "fixed", "budget": 116.60, "icon": "🛵" },
    { "name": "Arriendo", "type": "fixed", "budget": 117.00, "icon": "🏠" },
    { "name": "Garage", "type": "fixed", "budget": 25.00, "icon": "🔑" },
    { "name": "Servicios básicos", "type": "fixed", "budget": 25.00, "icon": "💡" },
    { "name": "Bar de la ofi", "type": "fixed", "budget": 15.00, "icon": "☕" },
    { "name": "Alimentación", "type": "fixed", "budget": 80.00, "icon": "🍽️" },
    { "name": "Gym", "type": "fixed", "budget": 35.00, "icon": "💪" },
    { "name": "Suscripciones digitales", "type": "fixed", "budget": 43.00, "icon": "📱" },
    { "name": "Gasolina", "type": "variable", "budget": 60.00, "icon": "⛽" }
  ],
  "funds": [
    { "name": "Reserva Moto", "target_monthly": 40.00, "icon": "🔧" },
    { "name": "Ahorro Personal", "target_monthly": 80.00, "icon": "💰" }
  ]
}
```

---

## Lógica de Negocio Importante

### Cálculo del balance mensual
```
balance = total_income - total_fixed_expenses - total_variable_expenses
                       - fund_deposits
```

### Alertas automáticas
- ⚠️ Variable supera presupuesto → alerta en dashboard
- ⚠️ No se hizo aporte al fondo este mes → recordatorio
- ✅ Ahorro >= meta mensual → celebración

### Proyección de ahorro
```
proyeccion_N_meses = fondo_actual + (aporte_mensual_promedio * N)
```

---

## Variables de Entorno
```env
DATABASE_URL=postgresql://user:pass@localhost:5432/finanzas
JWT_SECRET=super_secret_key
PORT=3001
FRONTEND_URL=http://localhost:5173
```

---

## CORS Setup
Permitir requests desde el frontend React:
```
Origin: http://localhost:5173  (dev)
Origin: https://tu-dominio.com (prod)
```

---

## Orden de Implementación Sugerido

1. Setup del proyecto + DB connection
2. Auth (register/login/JWT middleware)
3. Seed inicial con datos del usuario
4. CRUD de categorías e ingresos
5. CRUD de transacciones
6. Lógica de fondos (depósitos/retiros)
7. Endpoint de dashboard con cálculos
8. Alertas y proyecciones
9. Deploy (Railway, Render, o VPS)
