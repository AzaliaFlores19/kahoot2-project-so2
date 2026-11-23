# Decisiones técnicas

## Sistema operativo: Ubuntu Server 24.04 LTS

Distribución LTS con soporte extendido, systemd como gestor de servicios, `apt` y
herramientas de diagnóstico estándar (`ss`, `journalctl`, `ufw`). Se instala como
máquina virtual en Oracle Cloud (IaaS), donde el equipo administra el sistema
operativo completo: usuarios, permisos, servicios, red, firewall y respaldos.

## Servidor web: Nginx

Se eligió Nginx como proxy inverso por:

- soporte nativo de WebSocket mediante `proxy_set_header Upgrade` / `Connection`;
- configuración declarativa breve para servir el frontend y enrutar `/api`;
- menor superficie de configuración frente a Apache (`mod_proxy_wstunnel`,
  `mod_rewrite`).

Apache era una alternativa válida, pero requiere más módulos y reglas para el mismo
resultado con Socket.IO.

## Backend: NestJS

- arquitectura modular (módulos, controladores, servicios) que facilita separar los
  módulos de docente y estudiante;
- `ValidationPipe` y DTOs para validación de entradas;
- soporte oficial de WebSocket mediante `@nestjs/websockets` y `@nestjs/platform-socket.io`;
- integración limpia con Prisma mediante un servicio inyectable.

## Base de datos: PostgreSQL 16

- transacciones y restricciones `UNIQUE`, necesarias para evitar respuestas duplicadas
  en envíos simultáneos;
- tipado estricto de columnas y soporte de `enum`;
- herramientas de respaldo (`pg_dump` / `pg_restore`) y restauración verificable.

## ORM: Prisma

- migraciones versionadas en el repositorio (`prisma/migrations`), lo que permite
  reproducir el esquema en el servidor con `prisma migrate deploy`;
- cliente tipado compartido con TypeScript;
- el esquema viaja con el código; la base de datos nunca se copia entre entornos.

## Frontend: Next.js + Tailwind CSS

- React con enrutamiento por archivos y renderizado del lado del servidor;
- Tailwind permite construir la interfaz sin hojas de estilo extensas;
- en producción se ejecuta con `next start` detrás de Nginx, sin depender del
  servidor de desarrollo.

## Docker: solo desarrollo local

`backend/docker-compose.yaml` levanta únicamente PostgreSQL 16 para desarrollo, con el
fin de aislar la base local y usar la misma versión mayor que producción. El entorno
productivo no usa contenedores: la base de datos, la API y el frontend se ejecutan de
forma nativa bajo systemd, con usuario de servicio sin privilegios. Esta decisión
permite demostrar directamente los conceptos evaluados: `systemctl`, `journalctl`,
`ps`, `ss`, permisos y respaldos sobre el sistema operativo.
