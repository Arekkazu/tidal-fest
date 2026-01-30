# Stage 1: Builder
FROM oven/bun:1.1.38-alpine AS builder

# Instalar OpenSSL (requerido por Prisma)
RUN apk add --no-cache openssl

# Establecer directorio de trabajo
WORKDIR /app

# Copiar archivos de dependencias
COPY package.json bun.lock ./

# Instalar todas las dependencias (incluyendo devDependencies)
RUN bun install --frozen-lockfile

# Copiar el resto del código
COPY . .

# Generar el cliente de Prisma
RUN bunx prisma generate

# Compilar TypeScript
RUN bun run build

# Stage 2: Production
FROM oven/bun:1.1.38-alpine AS production

# Instalar OpenSSL (requerido por Prisma en runtime)
RUN apk add --no-cache openssl

# Establecer directorio de trabajo
WORKDIR /app

# Copiar package.json y bun.lock
COPY package.json bun.lock ./

# Instalar solo dependencias de producción
RUN bun install --frozen-lockfile --production

# Copiar archivos compilados desde el builder
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/generated ./generated
COPY --from=builder /app/prisma ./prisma

# Regenerar el cliente de Prisma en producción (necesario después de copiar)
RUN bunx prisma generate

# Exponer el puerto (Render usa PORT env variable)
EXPOSE 3000

# Script de inicio: ejecutar migraciones y luego iniciar el servidor
CMD bunx prisma migrate deploy && bun run start
