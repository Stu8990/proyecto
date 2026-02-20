# Guía de Deploy — App de Finanzas

## Stack
| Parte | Servicio | Costo |
|---|---|---|
| Frontend (React + Vite) | Vercel | Gratis |
| Backend (Express) | Railway | Gratis tier |
| Base de datos | Railway PostgreSQL | Gratis tier |

---

## Cambios ya hechos en el código

| Archivo | Qué hace |
|---|---|
| `.gitignore` | Evita subir `.env`, `node_modules`, `dev.db` |
| `backend/.gitignore` | Lo mismo para el backend |
| `.env.example` | Plantilla de variables del frontend (sin valores reales) |
| `backend/.env.example` | Idem para el backend |
| `backend/prisma/schema.prisma` | Cambiado de SQLite → PostgreSQL |

---

## Paso 1 — Subir a GitHub

Abrir terminal en la carpeta raíz del proyecto (`/proyecto`) y ejecutar:

```bash
git init
git add .
git commit -m "primer commit"
```

Luego en **github.com**:
1. Crear repositorio nuevo (puede ser privado)
2. Seguir los comandos que GitHub muestra para subir el código

---

## Paso 2 — Deploy Backend + Base de datos en Railway

1. Entrar a **railway.app** → loguearse con GitHub
2. **New Project → Deploy from GitHub repo** → seleccionar el repo
3. Elegir la carpeta `backend` como raíz del servicio
4. Agregar base de datos: **+ New → Database → PostgreSQL**
5. Railway genera la `DATABASE_URL` automáticamente
6. En el backend ir a **Variables** y agregar:

```
DATABASE_URL  = (la que genera Railway automáticamente)
JWT_SECRET    = (algo largo y secreto, ej: mi_app_finanzas_2024_xyz)
FRONTEND_URL  = (la URL de Vercel — la completás después del paso 3)
PORT          = 3001
```

7. Una vez deployado, Railway da una URL tipo:
   `https://tu-backend.railway.app`

---

## Paso 3 — Deploy Frontend en Vercel

1. Entrar a **vercel.com** → loguearse con GitHub
2. **New Project → importar el repo**
3. En **Root Directory** dejar `./` (la raíz del proyecto)
4. En **Variables de entorno** agregar:

```
VITE_API_URL = https://tu-backend.railway.app
```

5. Deploy → Vercel da una URL tipo:
   `https://tu-app.vercel.app`

---

## Paso 4 — Conectar Frontend con Backend

Volver a Railway y actualizar la variable:

```
FRONTEND_URL = https://tu-app.vercel.app
```

---

## Paso 5 — Migrar la base de datos

Una vez que el backend esté corriendo en Railway, ejecutar desde la terminal local (con la `DATABASE_URL` de Railway configurada):

```bash
cd backend
npx prisma migrate deploy
```

Esto crea todas las tablas en la base de datos de producción.

---

## Credenciales — Cómo funcionan

- El archivo `.env` **nunca se sube a GitHub** (está en `.gitignore`)
- Las variables de entorno se configuran directamente en los paneles de Railway y Vercel
- Nadie con acceso al repositorio puede ver las credenciales reales

---

## Acceso multi-usuario

El sistema ya tiene registro y login (`/api/auth/register` y `/api/auth/login`).
Cada persona crea su propia cuenta y ve únicamente sus datos (separados por `userId`).

Si querés que alguien gestione tu cuenta específica, le compartís tu email y contraseña — no necesita acceso al código ni a GitHub.
