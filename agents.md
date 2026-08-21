# Especificación Técnica de Backend & Agentes IA — Panas Pet Calendar

Este documento define la arquitectura, argumentos de API, modelos de datos, cron jobs de recordatorios y especificaciones de los **Agentes de Inteligencia Artificial** requeridos para el Backend de **Panas Pet Calendar**.

---

## 1. Arquitectura General del Backend

- **Stack Recomendado**: Node.js (Express / Fastify) o Python (FastAPI).
- **Base de Datos**: PostgreSQL / Supabase con extensiones JSONB y pgvector (para embeddings de historial clínico).
- **Cola de Tareas y Caché**: Redis + BullMQ (para el envío programado de recordatorios de vacunas y desparasitación).
- **Almacenamiento de Archivos**: AWS S3 / Cloudflare R2 / Supabase Storage (fotos de mascotas, fotos de cartillas de vacunación y facturas veterinarias).
- **Autenticación**: JWT / OAuth2 (Google Login).

---

## 2. Modelos de Datos & Estructuras (Schemas)

### 2.1. `User` (Usuario y Plan)
```json
{
  "id": "uuid",
  "name": "string (ej. Carolina & Mateo)",
  "email": "string (unique)",
  "password_hash": "string",
  "plan": "enum ('free', 'pro', 'ai')",
  "plan_expires_at": "timestamp with time zone | null",
  "phone": "string | null",
  "notification_preferences": {
    "email": true,
    "push": true,
    "whatsapp": false
  },
  "created_at": "timestamp",
  "updated_at": "timestamp"
}
```

---

### 2.2. `Pet` (Perfil del Pana)
```json
{
  "id": "uuid",
  "user_id": "uuid (foreign key -> User)",
  "name": "string (ej. Paris, Perla)",
  "species": "enum ('dog', 'cat', 'rabbit', 'bird', 'other')",
  "breed": "string (ej. Caniche / French Poodle)",
  "birthdate": "date (YYYY-MM-DD)",
  "weight_kg": "decimal(5,2) | null",
  "color": "string (hex code, ej. #f59e0b, #ec4899)",
  "photo_url": "string | null",
  "microchip_id": "string | null",
  "is_sterilized": "boolean",
  "notes": "text (alergias, cuidados especiales, moñitos)",
  "created_at": "timestamp",
  "updated_at": "timestamp"
}
```

---

### 2.3. `Event` (Historial Clínico, Vacunas y Cuidados)
Cada evento pertenece a una mascota y contiene una carga útil polimórfica (`payload`) según su `type`.

```json
{
  "id": "uuid",
  "pet_id": "uuid (foreign key -> Pet)",
  "user_id": "uuid (foreign key -> User)",
  "type": "enum ('vaccine', 'tick', 'dewormer', 'food', 'illness', 'treatment')",
  "date": "date (YYYY-MM-DD)",
  "payload": {
    /* Estructura específica según el tipo (ver abajo) */
  },
  "created_at": "timestamp",
  "updated_at": "timestamp"
}
```

#### Argumentos específicos por `type`:

#### A. Tipo `vaccine` (Gestión de Vacunación & Refuerzos Anuales)
```json
{
  "vaccine_name": "enum ('Séxtuple / Polivalente (DAPP)', 'Antirrábica (Rabia)', 'Tos de las Perreras (KC / Bordetella)', 'Giardia', 'Leptospirosis', 'Triple Felina (Gatos)', 'Leucemia Felina FeLV', 'Otra')",
  "dose_type": "enum ('Refuerzo Anual', '1ra Dosis', '2da Dosis', '3ra Dosis', 'Refuerzo Semestral')",
  "application_date": "date (YYYY-MM-DD)",
  "next_booster_date": "date (YYYY-MM-DD)",
  "lot_number": "string | null (número de lote de la vacuna)",
  "clinic_vet": "string | null (ej. Dr. Morales · Clínica San Francisco)",
  "vet_license": "string | null",
  "certificate_photo_url": "string | null (foto de la etiqueta o cartilla)"
}
```

#### B. Tipo `tick` (Antipulgas y Garrapatas)
```json
{
  "product_name": "string (ej. Bravecto, NexGard, Simparica)",
  "duration_months": "integer (ej. 1, 3)",
  "application_date": "date (YYYY-MM-DD)",
  "next_dose_date": "date (YYYY-MM-DD)",
  "weight_range": "string | null (ej. 10-20 kg)",
  "notes": "string | null"
}
```

#### C. Tipo `dewormer` (Desparasitante Interno)
```json
{
  "product_name": "string (ej. Drontal Plus, Total F, Canisan)",
  "dose_amount": "string (ej. 1 tableta, 2 ml)",
  "application_date": "date (YYYY-MM-DD)",
  "next_dose_date": "date (YYYY-MM-DD)",
  "notes": "string | null"
}
```

#### D. Tipo `food` (Nutrición y Comida)
```json
{
  "brand": "string (ej. Royal Canin Mini Adult)",
  "food_type": "enum ('Croquetas secas', 'Comida húmeda', 'BARF / Natural', 'Snacks & Premios', 'Dieta médica', 'Otro')",
  "weight_kg": "decimal(5,2) (ej. 3.5)",
  "price_cop": "decimal(12,2) (ej. 68000)",
  "daily_portion_g": "integer | null (ej. 120 g/día)",
  "estimated_empty_date": "date | null (calculada automáticamente)"
}
```

#### E. Tipo `illness` (Enfermedad y Síntomas)
```json
{
  "subtype": "enum ('Diarrea', 'Vómito', 'Fiebre', 'Letargo', 'Inapetencia', 'Alergia en piel', 'Otro')",
  "symptoms_description": "text",
  "temperature_celsius": "decimal(4,2) | null",
  "vet_consultation": "boolean",
  "prescribed_notes": "text | null"
}
```

#### F. Tipo `treatment` (Tratamientos & Procedimientos)
```json
{
  "treatment_name": "string (ej. Baño & Corte con Moñito Rosa, Limpieza dental, Antibiótico)",
  "start_date": "date (YYYY-MM-DD)",
  "end_date": "date | null (YYYY-MM-DD)",
  "medication_schedule": "string | null (ej. 1 pastilla cada 12h por 7 días)",
  "instructions": "text"
}
```

---

## 3. Endpoints de la API REST

### 3.1. Autenticación & Usuarios (`/api/auth`)
- `POST /api/auth/register`
  - **Body**: `{ "name": "string", "email": "string", "password": "string", "plan": "free|pro|ai" }`
  - **Returns**: `{ "token": "jwt_string", "user": UserObject }`
- `POST /api/auth/login`
  - **Body**: `{ "email": "string", "password": "string" }`
  - **Returns**: `{ "token": "jwt_string", "user": UserObject }`
- `GET /api/auth/me` (Auth: Bearer JWT)
  - **Returns**: `UserObject`

---

### 3.2. Mascotas (`/api/pets`)
- `GET /api/pets` -> Listado de mascotas del usuario autenticado.
- `POST /api/pets` -> Crea una nueva mascota.
  - **Body**: `{ "name": "Paris", "species": "dog", "breed": "Caniche", "birthdate": "2020-04-10", "color": "#f59e0b", "photo_url": "...", "notes": "..." }`
- `PUT /api/pets/:id` -> Actualiza ficha de mascota.
- `DELETE /api/pets/:id` -> Elimina mascota y sus eventos asociados.

---

### 3.3. Eventos & Historial (`/api/pets/:pet_id/events`)
- `GET /api/pets/:pet_id/events?type=vaccine&month=2026-08&search=Bravecto`
  - **Query Params**: `type`, `month`, `year`, `search`, `limit`, `offset`.
  - **Returns**: `{ "events": [EventObject], "total": 12 }`
- `POST /api/pets/:pet_id/events`
  - **Body**: `{ "type": "vaccine", "date": "2026-08-20", "payload": { ... } }`
- `PUT /api/events/:event_id` -> Edita un evento.
- `DELETE /api/events/:event_id` -> Elimina un evento.

---

### 3.4. Recordatorios & Alertas Activas (`/api/reminders`)
- `GET /api/reminders`
  - Retorna todas las alertas vigentes (vacunas próximas a vencer, antipulgas y desparasitantes en ventana de 45 días o vencidos).
- `POST /api/reminders/:id/snooze`
  - **Body**: `{ "days": 7 }` -> Pospone el recordatorio.

---

## 4. Agentes de Inteligencia Artificial (AI Agents)

### 🤖 Agente 1: **Proactive Vaccine & Health Reminder Agent**
- **Trigger**: Ejecución diaria a las 08:00 AM (Cron Job con BullMQ/Redis) o por webhook de evento nuevo.
- **Lógica**:
  1. Escanea las fechas de revacunación (`next_booster_date`), antipulgas (`next_dose_date`) y desparasitación.
  2. Ventanas de alerta:
     - **Vacunas Anuales**: Alertas a los **30 días**, **15 días**, **3 días** y **día de vencimiento**.
     - **Antipulgas (Bravecto/NexGard)**: Alertas a los **7 días** y **día de vencimiento**.
     - **Desparasitación**: Alertas a los **7 días**.
  3. Genera un payload contextual personalizado:
     ```json
     {
       "pet_name": "Paris",
       "alert_type": "vaccine_annual_due",
       "vaccine_name": "Séxtuple / Polivalente (DAPP)",
       "days_remaining": 15,
       "due_date": "2026-09-10",
       "suggested_action": "Agendar cita con Dr. Morales para refuerzo anual."
     }
     ```
  4. Despacha notificación por Push Web / Email / WhatsApp (Bold / Twilio integration).

---

### 🤖 Agente 2: **OCR Veterinary Receipt & Vaccine Card Parser (Plan IA)**
- **Endpoint**: `POST /api/ai/ocr/vaccine-card` (Multipart Form Data con imagen de cartilla médica).
- **Prompt del Modelo (Gemini Vision)**:
  - Extrae de la imagen:
    - Nombre de la mascota.
    - Vacuna aplicada (Séxtuple, Rabia, KC, etc.).
    - Número de lote y laboratorio (ej. Nobivac, Vanguard).
    - Fecha de aplicación y fecha escrita del próximo refuerzo.
    - Firma y sello del veterinario.
- **Respuesta Estructurada JSON**:
  ```json
  {
    "detected_type": "vaccine",
    "vaccine_name": "Séxtuple / Polivalente (DAPP)",
    "application_date": "2026-08-20",
    "next_booster_date": "2027-08-20",
    "lot_number": "A192B88",
    "clinic_vet": "Clínica Veterinaria San Francisco",
    "confidence_score": 0.96
  }
  ```

---

### 🤖 Agente 3: **Nutritional & Symptom Analysis Agent (Plan IA)**
- **Endpoint**: `POST /api/ai/health/consult`
- **Argumentos de Entrada**:
  ```json
  {
    "pet_id": "pet_paris",
    "current_symptoms": "Presentó vómito amarillo esta mañana pero sigue tomando agua",
    "food_brand": "Royal Canin Mini Adult",
    "age": "6 años",
    "species": "dog",
    "breed": "Caniche"
  }
  ```
- **Salida del Agente**:
  - Evaluación de severidad (`leve`, `moderada`, `urgente`).
  - Recomendaciones inmediatas (hidratación, reposo digestivo).
  - Sugerencia de preguntas específicas para llevar al veterinario.
  - Advertencias sobre cuándo acudir a urgencias de inmediato.

---

## 5. Resumen de Flujo de Datos

```mermaid
graph TD
  User((Usuario)) -->|Registra Vacuna / Dosis| Frontend[React + Vite App]
  Frontend -->|POST /api/pets/:id/events| BackendAPI[API REST Node/FastAPI]
  BackendAPI -->|Guarda Registro| DB[(PostgreSQL Database)]
  
  CronWorker[Cron Worker 08:00 AM] -->|Escanea fechas próximas| DB
  CronWorker -->|Detecta Vacuna en <= 30 días| ReminderAgent[Health Reminder Agent]
  ReminderAgent -->|Envía Alerta| NotificationService[Push / Email / WhatsApp]
  NotificationService -->|Alerta: Paris vence Séxtuple en 15 días| User
  
  User -->|Sube foto de carnet| AIOCR[OCR Agent Gemini]
  AIOCR -->|Devuelve JSON estructurado| Frontend
```
