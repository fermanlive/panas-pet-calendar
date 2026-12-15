# Diagrama Entidad-Relación (ERD) — Panas Pet Calendar (PostgreSQL)

Este documento describe formalmente el modelo de datos relacional para **Panas Pet Calendar** implementado sobre **PostgreSQL 14+**.

---

## 1. Diagrama Entidad-Relación (Mermaid)

```mermaid
erDiagram
    USERS ||--o{ PETS : "owns (1:N)"
    USERS ||--o{ AI_CONSULTATIONS : "requests (1:N)"
    USERS ||--o{ NOTIFICATION_LOGS : "receives (1:N)"
    
    PETS ||--o{ EVENTS : "records (1:N)"
    PETS ||--o{ REMINDERS : "triggers (1:N)"
    PETS ||--o{ AI_CONSULTATIONS : "concerns (1:N)"
    
    EVENTS ||--o| REMINDERS : "schedules (1:1)"

    USERS {
        uuid id PK
        varchar(120) name
        varchar(255) email UK
        varchar(255) password_hash
        plan_type plan "enum: free, pro, ai"
        timestamptz plan_expires_at
        varchar(30) phone
        jsonb notification_preferences
        timestamptz created_at
        timestamptz updated_at
    }

    PETS {
        uuid id PK
        uuid user_id FK
        varchar(100) name "ej. Paris, Perla"
        pet_species species "enum: dog, cat, rabbit, bird, other"
        varchar(100) breed "ej. Caniche / French Poodle"
        date birthdate
        decimal weight_kg "precision (5,2)"
        varchar(7) color "hex code: #f59e0b"
        text photo_url
        varchar(50) microchip_id
        boolean is_sterilized
        text notes "cuidados, moñitos, alergias"
        timestamptz created_at
        timestamptz updated_at
    }

    EVENTS {
        uuid id PK
        uuid pet_id FK
        uuid user_id FK
        event_type type "enum: vaccine, tick, dewormer, food, illness, treatment"
        date event_date
        jsonb payload "datos específicos según type"
        text notes
        timestamptz created_at
        timestamptz updated_at
    }

    REMINDERS {
        uuid id PK
        uuid pet_id FK
        uuid user_id FK
        uuid event_id FK "nullable"
        reminder_type type "enum: vaccine_booster, tick_treatment, deworming, food_reorder, medication"
        varchar(255) title "ej. Refuerzo Séxtuple para Paris"
        text description
        date due_date
        reminder_status status "enum: pending, snoozed, completed, cancelled"
        date snoozed_until
        jsonb alert_metadata "días restantes, acción sugerida"
        timestamptz created_at
        timestamptz updated_at
    }

    AI_CONSULTATIONS {
        uuid id PK
        uuid user_id FK
        uuid pet_id FK "nullable"
        consultation_type type "enum: ocr_vaccine_card, health_triage, nutrition_plan"
        text input_prompt_or_image_url
        jsonb structured_response "resultado parseado por Gemini"
        varchar(20) severity_level "leve, moderada, urgente"
        decimal confidence_score
        timestamptz created_at
    }

    NOTIFICATION_LOGS {
        uuid id PK
        uuid user_id FK
        uuid reminder_id FK "nullable"
        channel_type channel "enum: push, email, whatsapp"
        varchar(255) destination
        text message_body
        notification_status status "enum: sent, failed, pending"
        timestamptz sent_at
    }
```

---

## 2. Diccionario de Entidades y Atributos

### 2.1. `users` (Cuentas y Suscripciones)
Almacena la información de los dueños de mascotas, credenciales y plan contratado.

| Columna | Tipo PostgreSQL | Restricciones | Descripción |
| :--- | :--- | :--- | :--- |
| `id` | `UUID` | `PRIMARY KEY`, Default: `gen_random_uuid()` | Identificador único del usuario |
| `name` | `VARCHAR(120)` | `NOT NULL` | Nombre completo (ej. Carolina & Mateo) |
| `email` | `VARCHAR(255)` | `NOT NULL`, `UNIQUE` | Correo electrónico de inicio de sesión |
| `password_hash` | `VARCHAR(255)` | `NOT NULL` | Contraseña cifrada con bcrypt |
| `plan` | `plan_type` (ENUM) | `NOT NULL`, Default `'free'` | `free`, `pro`, `ai` |
| `plan_expires_at` | `TIMESTAMPTZ` | `NULL` | Fecha de expiración de suscripción |
| `phone` | `VARCHAR(30)` | `NULL` | Teléfono para alertas de WhatsApp |
| `notification_preferences` | `JSONB` | Default `'{"email": true, "push": true, "whatsapp": false}'` | Preferencias de canales de alerta |
| `created_at` | `TIMESTAMPTZ` | Default `NOW()` | Fecha de creación del registro |
| `updated_at` | `TIMESTAMPTZ` | Default `NOW()` | Última actualización |

---

### 2.2. `pets` (Perfiles de Mascotas / Panas)
Representa a cada una de las mascotas vinculadas a un usuario (como Paris y Perla).

| Columna | Tipo PostgreSQL | Restricciones | Descripción |
| :--- | :--- | :--- | :--- |
| `id` | `UUID` | `PRIMARY KEY`, Default: `gen_random_uuid()` | Identificador único de la mascota |
| `user_id` | `UUID` | `NOT NULL`, `REFERENCES users(id) ON DELETE CASCADE` | Llave foránea al usuario dueño |
| `name` | `VARCHAR(100)` | `NOT NULL` | Nombre del pana (ej. Paris, Perla) |
| `species` | `pet_species` (ENUM) | `NOT NULL`, Default `'dog'` | `dog`, `cat`, `rabbit`, `bird`, `other` |
| `breed` | `VARCHAR(100)` | `NULL` | Raza (ej. Caniche / French Poodle) |
| `birthdate` | `DATE` | `NULL` | Fecha de nacimiento |
| `weight_kg` | `NUMERIC(5,2)` | `CHECK (weight_kg > 0)` | Peso en kilogramos |
| `color` | `VARCHAR(7)` | Default `'#f59e0b'` | Código hexadecimal para UI |
| `photo_url` | `TEXT` | `NULL` | Enlace a imagen o avatar |
| `microchip_id` | `VARCHAR(50)` | `NULL` | Número de microchip |
| `is_sterilized` | `BOOLEAN` | Default `FALSE` | Indicador de esterilización |
| `notes` | `TEXT` | `NULL` | Notas especiales (moñitos, alergias, etc.) |
| `created_at` | `TIMESTAMPTZ` | Default `NOW()` | Timestamp de registro |
| `updated_at` | `TIMESTAMPTZ` | Default `NOW()` | Timestamp de actualización |

---

### 2.3. `events` (Historial Clínico, Vacunas y Cuidados)
Registro polimórfico mediante `JSONB` que permite almacenar eventos de salud estandarizados.

| Columna | Tipo PostgreSQL | Restricciones | Descripción |
| :--- | :--- | :--- | :--- |
| `id` | `UUID` | `PRIMARY KEY`, Default: `gen_random_uuid()` | Identificador del evento |
| `pet_id` | `UUID` | `NOT NULL`, `REFERENCES pets(id) ON DELETE CASCADE` | Mascota asociada |
| `user_id` | `UUID` | `NOT NULL`, `REFERENCES users(id) ON DELETE CASCADE` | Usuario creador |
| `type` | `event_type` (ENUM) | `NOT NULL` | `vaccine`, `tick`, `dewormer`, `food`, `illness`, `treatment` |
| `event_date` | `DATE` | `NOT NULL` | Fecha de realización/aplicación |
| `payload` | `JSONB` | `NOT NULL`, Default `'{}'::jsonb` | Carga de datos polimórfica (ver esquemas abajo) |
| `notes` | `TEXT` | `NULL` | Observaciones adicionales |
| `created_at` | `TIMESTAMPTZ` | Default `NOW()` | Timestamp de creación |
| `updated_at` | `TIMESTAMPTZ` | Default `NOW()` | Timestamp de actualización |

#### Estructuras de `payload` en `events`:

1. **`type = 'vaccine'`**:
```json
{
  "vaccine_name": "Séxtuple / Polivalente (DAPP)",
  "dose_type": "Refuerzo Anual",
  "application_date": "2025-09-10",
  "next_booster_date": "2026-09-10",
  "lot_number": "A192B88",
  "clinic_vet": "Clínica Veterinaria San Francisco",
  "vet_license": "COL-VET-9821",
  "certificate_photo_url": "https://storage.../carnet.jpg"
}
```

2. **`type = 'tick'` (Antipulgas / Garrapatas)**:
```json
{
  "product_name": "Bravecto 10-20kg",
  "duration_months": 3,
  "application_date": "2026-08-01",
  "next_dose_date": "2026-11-01",
  "weight_range": "10-20 kg"
}
```

3. **`type = 'dewormer'` (Desparasitación)**:
```json
{
  "product_name": "Drontal Plus",
  "dose_amount": "1 tableta",
  "application_date": "2026-07-20",
  "next_dose_date": "2026-10-20"
}
```

4. **`type = 'food'` (Alimentación)**:
```json
{
  "brand": "Royal Canin Mini Adult",
  "food_type": "Croquetas secas",
  "weight_kg": 3.5,
  "price_cop": 68000,
  "daily_portion_g": 120,
  "estimated_empty_date": "2026-09-15"
}
```

5. **`type = 'illness'` (Síntomas & Enfermedades)**:
```json
{
  "subtype": "Diarrea",
  "symptoms_description": "Vómito leve y decaimiento",
  "temperature_celsius": 38.8,
  "vet_consultation": true,
  "prescribed_notes": "Hidratación y dieta blanda"
}
```

6. **`type = 'treatment'` (Peluquería / Tratamientos)**:
```json
{
  "treatment_name": "Baño & Corte Poodle con Moñito Rosa",
  "start_date": "2026-08-05",
  "end_date": "2026-08-05",
  "medication_schedule": null,
  "instructions": "Corte higiénico y arreglo de moños rosas"
}
```

---

### 2.4. `reminders` (Motor de Recordatorios Preventivos)
Almacena alertas calculadas proactivamente para refuerzos anuales de vacunas, antipulgas y compras de comida.

| Columna | Tipo PostgreSQL | Restricciones | Descripción |
| :--- | :--- | :--- | :--- |
| `id` | `UUID` | `PRIMARY KEY`, Default `gen_random_uuid()` | Identificador del recordatorio |
| `pet_id` | `UUID` | `NOT NULL`, `REFERENCES pets(id) ON DELETE CASCADE` | Mascota asociada |
| `user_id` | `UUID` | `NOT NULL`, `REFERENCES users(id) ON DELETE CASCADE` | Usuario |
| `event_id` | `UUID` | `NULL`, `REFERENCES events(id) ON DELETE SET NULL` | Evento origen del recordatorio |
| `type` | `reminder_type` (ENUM) | `NOT NULL` | Tipo de alerta |
| `title` | `VARCHAR(255)` | `NOT NULL` | Título del recordatorio |
| `description` | `TEXT` | `NULL` | Instrucción o detalle |
| `due_date` | `DATE` | `NOT NULL` | Fecha de vencimiento |
| `status` | `reminder_status` (ENUM) | Default `'pending'` | `pending`, `snoozed`, `completed`, `cancelled` |
| `snoozed_until` | `DATE` | `NULL` | Fecha si fue pospuesto |
| `alert_metadata` | `JSONB` | Default `'{}'::jsonb` | Metadatos calculados (días restantes, etc.) |
| `created_at` | `TIMESTAMPTZ` | Default `NOW()` | Timestamp de creación |
| `updated_at` | `TIMESTAMPTZ` | Default `NOW()` | Timestamp de actualización |

---

### 2.5. `ai_consultations` (Historial de Agentes IA)
Registra las consultas a modelos de IA (OCR de cartillas veterinarias con Gemini y triaje de salud).

| Columna | Tipo PostgreSQL | Restricciones | Descripción |
| :--- | :--- | :--- | :--- |
| `id` | `UUID` | `PRIMARY KEY`, Default `gen_random_uuid()` | Identificador único |
| `user_id` | `UUID` | `NOT NULL`, `REFERENCES users(id) ON DELETE CASCADE` | Usuario solicitante |
| `pet_id` | `UUID` | `NULL`, `REFERENCES pets(id) ON DELETE SET NULL` | Mascota vinculada |
| `type` | `consultation_type` (ENUM) | `NOT NULL` | `ocr_vaccine_card`, `health_triage`, `nutrition_plan` |
| `input_prompt_or_image_url` | `TEXT` | `NOT NULL` | Texto o URL enviada |
| `structured_response` | `JSONB` | `NOT NULL` | Respuesta parseada en JSON |
| `severity_level` | `VARCHAR(20)` | `NULL` | `leve`, `moderada`, `urgente` |
| `confidence_score` | `NUMERIC(4,3)` | `NULL` | Nivel de confianza (0.000 a 1.000) |
| `created_at` | `TIMESTAMPTZ` | Default `NOW()` | Timestamp de la consulta |

---

## 3. Índices Estratégicos y Optimización

1. **Índices B-Tree para Foreign Keys y Consultas Frecuentes**:
   - `CREATE INDEX idx_pets_user_id ON pets(user_id);`
   - `CREATE INDEX idx_events_pet_id ON events(pet_id);`
   - `CREATE INDEX idx_events_user_date ON events(user_id, event_date DESC);`
   - `CREATE INDEX idx_events_type ON events(type);`
   - `CREATE INDEX idx_reminders_user_status_date ON reminders(user_id, status, due_date ASC);`

2. **Índices GIN sobre columnas `JSONB`**:
   - `CREATE INDEX idx_events_payload_gin ON events USING GIN (payload);`
   - Permite consultas rápidas por campos anidados como `payload->>'next_booster_date'` o `payload->>'vaccine_name'`.
