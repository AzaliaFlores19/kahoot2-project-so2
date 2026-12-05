# Kahoot2 — Plataforma de cuestionarios en tiempo real

Proyecto final de **Sistemas Operativos II**. Docentes crean cuestionarios y salas con
código de acceso; los estudiantes responden desde cualquier dispositivo y el servidor
calcula el puntaje y la clasificación en tiempo real.

## Stack

| Componente | Tecnología |
|---|---|
| Frontend | Next.js 16 (App Router) + React 19 + TypeScript + Tailwind CSS 4 |
| Backend | NestJS 12 + Prisma ORM + Socket.IO |
| Base de datos | PostgreSQL 16 |
| Gestor de paquetes | pnpm |
| Servidor | Ubuntu Server 24.04 LTS (Oracle Cloud) + Nginx + systemd |

## Estructura

```
backend/    API REST y WebSocket (NestJS)
  prisma/   esquema y migraciones
frontend/   interfaz web (Next.js)
deploy/     configuración de servidor (nginx, systemd, scripts)
docs/       documentación y evidencias
```

## Requisitos

- Node.js 22 o superior
- pnpm 11 (`corepack enable`)
- Docker (solo para la base de datos de desarrollo)

## Desarrollo local

> **Etapa actual:** el frontend consume el API del backend NestJS. La autenticación
> (cookie de sesión `httpOnly`), las tablas y el puntaje viven en PostgreSQL y los
> gestiona Prisma desde `backend/`.

### 1. Base de datos

```bash
cd backend
docker compose up -d
docker compose ps        # debe aparecer "healthy"
```

Levanta PostgreSQL 16 en `localhost:5433` con la base `kahoot_db_dev`.
El volumen `pgdata` conserva los datos entre reinicios.

### 2. Backend

```bash
cd backend
pnpm install
cp .env.example .env     # ajustar credenciales locales
pnpm exec prisma migrate deploy
pnpm db:seed             # docente demo, cuestionario de 10 preguntas y sala DEMO24
pnpm start:dev           # http://127.0.0.1:4000
```

El seed crea el docente `docente@demo.com` / `demo1234`, el cuestionario demo y la
sala `DEMO24` en estado `lobby`. Ejecutarlo de nuevo reinicia esa sala y deja el
cuestionario listo para jugar.

### 3. Frontend

```bash
cd frontend
pnpm install
pnpm dev                 # http://localhost:3000
```

La variable `NEXT_PUBLIC_API_URL` (en `frontend/.env.local`) apunta al backend NestJS.
En producción no se define: el frontend usa rutas relativas y Nginx enruta `/api` y
`/socket.io` al backend.

## Puertos

| Puerto | Servicio | Alcance |
|---|---|---|
| 3000 | Next.js | local |
| 4000 | NestJS | local |
| 5433 | PostgreSQL (Docker) | local |
| 80 / 443 | Nginx | producción |

## Scripts útiles

| Comando | Dónde | Qué hace |
|---|---|---|
| `pnpm start:dev` | backend | API con recarga en caliente |
| `pnpm build` | ambos | compila para producción |
| `pnpm exec prisma migrate dev --name <nombre>` | backend | crea migración (desarrollo) |
| `pnpm exec prisma migrate deploy` | backend | aplica migraciones (producción) |
| `pnpm exec prisma studio` | backend | explorador de datos |
| `docker compose down -v` | backend | borra la base de datos local |

> **Importante con Prisma:** usa siempre `pnpm exec prisma ...`. `npx prisma` descarga
> la última versión (7/8), que ya no acepta `url` dentro de `schema.prisma`, y falla con
> *"The datasource property `url` is no longer supported in schema files"*. El proyecto
> está fijado en Prisma 6.19.3.

## Despliegue

El servidor usa PostgreSQL nativo administrado con systemd, no contenedores.
`backend/docker-compose.yaml` es exclusivamente para desarrollo local.

Procedimiento completo en [`docs/manual-admin.md`](docs/manual-admin.md).
