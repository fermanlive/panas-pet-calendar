# Base de Datos PostgreSQL — Panas Pet Calendar

Este directorio contiene las definiciones de arquitectura relacional, DDL, datos iniciales y el Diagrama Entidad-Relación para el backend de **Panas Pet Calendar**.

---

## 📁 Archivos en este Directorio

- **[`ERD.md`](./ERD.md)**: Diagrama Entidad-Relación completo en Mermaid, diccionario de datos, restricciones e índices.
- **[`schema.sql`](./schema.sql)**: Script DDL para inicializar la base de datos en PostgreSQL 14+, incluyendo tipos ENUM, claves foráneas en cascada, triggers para `updated_at`, índices B-Tree y GIN para JSONB, y vistas analíticas.
- **[`seeds.sql`](./seeds.sql)**: Datos de prueba con el usuario demo, los perfiles de **Paris** y **Perla** (Caniches / Poodles) y su historial clínico completo.

---

## 🚀 Cómo ejecutar en PostgreSQL

### Opción 1: Con `psql` (Línea de comandos)
```bash
# 1. Crear base de datos
createdb -U postgres panas_pet_calendar

# 2. Ejecutar Schema
psql -U postgres -d panas_pet_calendar -f database/schema.sql

# 3. Ejecutar Seeds
psql -U postgres -d panas_pet_calendar -f database/seeds.sql
```

### Opción 2: Con Docker
```bash
docker run --name panas-postgres -e POSTGRES_PASSWORD=postgres -e POSTGRES_DB=panas_pet_calendar -p 5432:5432 -d postgres:16-alpine
```

### Opción 3: En Supabase / Neon / AWS RDS
1. Abre el **SQL Editor** de tu proveedor.
2. Pega y ejecuta el contenido de `schema.sql`.
3. Pega y ejecuta el contenido de `seeds.sql`.
