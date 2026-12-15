# Backend API — Panas Pet Calendar (Node.js & Express)

API REST completa para la gestión de mascotas, historial médico y vacunas, antipulgas, desparasitación, alimentación, motor inteligente de recordatorios preventivos y agentes de Inteligencia Artificial (OCR y triaje veterinario).

---

## 🛠️ Tecnologías y Arquitectura

- **Entorno de Ejecución**: Node.js
- **Framework Web**: Express.js
- **Base de Datos**: PostgreSQL 14+ (con Pool `pg` y soporte dual de almacén en memoria para desarrollo local instantáneo)
- **Seguridad y Cifrado**: JWT (`jsonwebtoken`) y `bcryptjs`
- **Validación de Schemas**: `zod`
- **Carga de Archivos**: `multer`
- **Logger**: `morgan`

---

## 🚀 Instalación y Puesta en Marcha

### 1. Instalar Dependencias
```bash
cd backend
npm install
```

### 2. Configurar Variables de Entorno
Copia el archivo `.env.example` a `.env`:
```bash
cp .env.example .env
```

Configura tus variables en `.env`:
```env
PORT=4000
NODE_ENV=development
CORS_ORIGIN=http://localhost:5173
DATABASE_URL=postgres://postgres:postgres@localhost:5432/panas_pet_calendar
JWT_SECRET=tu_clave_secreta_jwt_2026
JWT_EXPIRES_IN=7d
```

### 3. Iniciar el Servidor
```bash
# Modo desarrollo con nodemon
npm run dev

# Modo producción
npm start
```

---

## 📚 Catálogo de Endpoints de la API

### 1. Autenticación (`/api/auth`)

| Método | Endpoint | Autenticación | Descripción |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Pública | Registra un nuevo usuario |
| `POST` | `/api/auth/login` | Pública | Inicia sesión y retorna token JWT |
| `GET` | `/api/auth/me` | Bearer Token | Retorna información del usuario autenticado |
| `PUT` | `/api/auth/profile` | Bearer Token | Actualiza nombre, teléfono o preferencias |
| `POST` | `/api/auth/upgrade-plan` | Bearer Token | Actualiza el plan del usuario (`free`, `pro`, `ai`) |

#### Ejemplo de Login:
```json
// POST /api/auth/login
{
  "email": "mateo@panas.app",
  "password": "panas123"
}
```

---

### 2. Mascotas (`/api/pets`)

| Método | Endpoint | Descripción |
| :--- | :--- | :--- |
| `GET` | `/api/pets` | Lista todas las mascotas del usuario con su historial |
| `POST` | `/api/pets` | Registra una nueva mascota (Paris, Perla, etc.) |
| `GET` | `/api/pets/:id` | Obtiene el detalle de una mascota |
| `PUT` | `/api/pets/:id` | Actualiza la información de una mascota |
| `DELETE` | `/api/pets/:id` | Elimina una mascota y sus eventos asociados en cascada |

#### Ejemplo de Creación de Mascota:
```json
// POST /api/pets
{
  "name": "Paris",
  "species": "dog",
  "breed": "Caniche / French Poodle",
  "birthdate": "2020-04-10",
  "weight_kg": 4.2,
  "color": "#f59e0b",
  "notes": "Perrita blanca muy dulce, lleva moñito rosado"
}
```

---

### 3. Historial de Salud & Eventos (`/api/events` o `/api/pets/:pet_id/events`)

| Método | Endpoint | Descripción |
| :--- | :--- | :--- |
| `GET` | `/api/events` | Lista eventos con filtros (`pet_id`, `type`, `month`, `year`, `search`) |
| `POST` | `/api/events` | Registra un evento (vacuna, antipulgas, comida, etc.) |
| `PUT` | `/api/events/:id` | Actualiza un evento |
| `DELETE` | `/api/events/:id` | Elimina un evento y limpia su recordatorio vinculado |

#### Ejemplo de Registro de Vacuna (Genera recordatorio automático):
```json
// POST /api/events
{
  "pet_id": "b0000000-0000-0000-0000-000000000001",
  "type": "vaccine",
  "event_date": "2026-08-20",
  "payload": {
    "vaccine_name": "Séxtuple / Polivalente (DAPP)",
    "dose_type": "Refuerzo Anual",
    "application_date": "2026-08-20",
    "next_booster_date": "2027-08-20",
    "lot_number": "A192B88",
    "clinic_vet": "Clínica Veterinaria San Francisco"
  },
  "notes": "Refuerzo anual aplicado exitosamente"
}
```

---

### 4. Motor de Recordatorios Preventivos (`/api/reminders`)

| Método | Endpoint | Descripción |
| :--- | :--- | :--- |
| `GET` | `/api/reminders` | Obtiene alertas activas calculando días restantes y nivel de urgencia (`overdue`, `imminent`, `upcoming`, `future`) |
| `POST` | `/api/reminders` | Crea un recordatorio personalizado |
| `POST` | `/api/reminders/:id/snooze` | Pospone el recordatorio (`{ "days": 7 }`) |
| `POST` | `/api/reminders/:id/complete` | Marca el recordatorio como completado |

---

### 5. Agentes de Inteligencia Artificial (`/api/ai`)

| Método | Endpoint | Descripción |
| :--- | :--- | :--- |
| `POST` | `/api/ai/ocr/vaccine-card` | Extrae estructuradamente los datos de una foto de cartilla médica |
| `POST` | `/api/ai/health/consult` | Triaje veterinario y evaluación de síntomas de mascotas |

#### Ejemplo de Triaje de Salud IA:
```json
// POST /api/ai/health/consult
{
  "pet_id": "b0000000-0000-0000-0000-000000000001",
  "current_symptoms": "Presentó vómito amarillo pero sigue tomando agua",
  "species": "dog",
  "breed": "Caniche"
}
```
