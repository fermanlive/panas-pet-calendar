-- ============================================================================
-- Panas Pet Calendar — PostgreSQL Database DDL Schema
-- Compatible with PostgreSQL 14+ / Supabase / Neon / AWS RDS
-- ============================================================================

-- 1. Extensiones requeridas
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 2. Definición de Tipos Enumerados (ENUMs)
DO $$ BEGIN
    CREATE TYPE plan_type AS ENUM ('free', 'pro', 'ai');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE pet_species AS ENUM ('dog', 'cat', 'rabbit', 'bird', 'other');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE event_type AS ENUM ('vaccine', 'tick', 'dewormer', 'food', 'illness', 'treatment');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE reminder_type AS ENUM ('vaccine_booster', 'tick_treatment', 'deworming', 'food_reorder', 'medication', 'custom');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE reminder_status AS ENUM ('pending', 'snoozed', 'completed', 'cancelled');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE consultation_type AS ENUM ('ocr_vaccine_card', 'health_triage', 'nutrition_plan');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE channel_type AS ENUM ('push', 'email', 'whatsapp');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE notification_status AS ENUM ('sent', 'failed', 'pending');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

-- 3. Función auxiliar para actualización de updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

-- ============================================================================
-- 4. Creación de Tablas Principales
-- ============================================================================

-- 4.1. Tabla: users
CREATE TABLE IF NOT EXISTS users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(120) NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    password_hash VARCHAR(255),
    google_id VARCHAR(255),
    avatar_url TEXT,
    auth_provider VARCHAR(30) NOT NULL DEFAULT 'local',
    plan plan_type NOT NULL DEFAULT 'free',
    plan_expires_at TIMESTAMPTZ,
    phone VARCHAR(30),
    notification_preferences JSONB NOT NULL DEFAULT '{"email": true, "push": true, "whatsapp": false}'::jsonb,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TRIGGER trg_users_updated_at
BEFORE UPDATE ON users
FOR EACH ROW
EXECUTE FUNCTION update_updated_at_column();

-- 4.2. Tabla: pets
CREATE TABLE IF NOT EXISTS pets (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    name VARCHAR(100) NOT NULL,
    species pet_species NOT NULL DEFAULT 'dog',
    breed VARCHAR(100),
    birthdate DATE,
    weight_kg NUMERIC(5,2) CHECK (weight_kg IS NULL OR weight_kg > 0),
    color VARCHAR(7) NOT NULL DEFAULT '#f59e0b',
    photo_url TEXT,
    microchip_id VARCHAR(50),
    is_sterilized BOOLEAN NOT NULL DEFAULT FALSE,
    notes TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TRIGGER trg_pets_updated_at
BEFORE UPDATE ON pets
FOR EACH ROW
EXECUTE FUNCTION update_updated_at_column();

-- 4.3. Tabla: events (Eventos polimórficos de salud y cuidados)
CREATE TABLE IF NOT EXISTS events (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    pet_id UUID NOT NULL REFERENCES pets(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    type event_type NOT NULL,
    event_date DATE NOT NULL,
    payload JSONB NOT NULL DEFAULT '{}'::jsonb,
    notes TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TRIGGER trg_events_updated_at
BEFORE UPDATE ON events
FOR EACH ROW
EXECUTE FUNCTION update_updated_at_column();

-- 4.4. Tabla: reminders (Recordatorios y Alertas Preventivas)
CREATE TABLE IF NOT EXISTS reminders (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    pet_id UUID NOT NULL REFERENCES pets(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    event_id UUID REFERENCES events(id) ON DELETE SET NULL,
    type reminder_type NOT NULL DEFAULT 'custom',
    title VARCHAR(255) NOT NULL,
    description TEXT,
    due_date DATE NOT NULL,
    status reminder_status NOT NULL DEFAULT 'pending',
    snoozed_until DATE,
    alert_metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TRIGGER trg_reminders_updated_at
BEFORE UPDATE ON reminders
FOR EACH ROW
EXECUTE FUNCTION update_updated_at_column();

-- 4.5. Tabla: ai_consultations (Registro de Agentes IA & OCR)
CREATE TABLE IF NOT EXISTS ai_consultations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    pet_id UUID REFERENCES pets(id) ON DELETE SET NULL,
    type consultation_type NOT NULL,
    input_prompt_or_image_url TEXT NOT NULL,
    structured_response JSONB NOT NULL,
    severity_level VARCHAR(20),
    confidence_score NUMERIC(4,3) CHECK (confidence_score IS NULL OR (confidence_score >= 0 AND confidence_score <= 1)),
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 4.6. Tabla: notification_logs (Historial de Envíos Push/Email/WhatsApp)
CREATE TABLE IF NOT EXISTS notification_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    reminder_id UUID REFERENCES reminders(id) ON DELETE SET NULL,
    channel channel_type NOT NULL,
    destination VARCHAR(255) NOT NULL,
    message_body TEXT NOT NULL,
    status notification_status NOT NULL DEFAULT 'pending',
    error_message TEXT,
    sent_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- ============================================================================
-- 5. Creación de Índices Estratégicos
-- ============================================================================

-- Índices B-Tree para Foreign Keys y filtros comunes
CREATE INDEX IF NOT EXISTS idx_pets_user_id ON pets(user_id);
CREATE INDEX IF NOT EXISTS idx_events_pet_id ON events(pet_id);
CREATE INDEX IF NOT EXISTS idx_events_user_id ON events(user_id);
CREATE INDEX IF NOT EXISTS idx_events_user_date ON events(user_id, event_date DESC);
CREATE INDEX IF NOT EXISTS idx_events_type ON events(type);
CREATE INDEX IF NOT EXISTS idx_reminders_user_status ON reminders(user_id, status, due_date ASC);
CREATE INDEX IF NOT EXISTS idx_reminders_pet_id ON reminders(pet_id);
CREATE INDEX IF NOT EXISTS idx_ai_consultations_user ON ai_consultations(user_id, created_at DESC);

-- Índices GIN sobre campos JSONB
CREATE INDEX IF NOT EXISTS idx_events_payload_gin ON events USING GIN (payload);
CREATE INDEX IF NOT EXISTS idx_users_notification_preferences_gin ON users USING GIN (notification_preferences);
CREATE INDEX IF NOT EXISTS idx_reminders_metadata_gin ON reminders USING GIN (alert_metadata);

-- ============================================================================
-- 6. Vistas Útiles para la Aplicación
-- ============================================================================

-- Vista: Resumen de recordatorios activos y vigentes
CREATE OR REPLACE VIEW vw_active_reminders AS
SELECT 
    r.id AS reminder_id,
    r.user_id,
    r.pet_id,
    p.name AS pet_name,
    p.species AS pet_species,
    p.color AS pet_color,
    p.photo_url AS pet_photo_url,
    r.type AS reminder_type,
    r.title,
    r.description,
    r.due_date,
    r.status,
    r.snoozed_until,
    (r.due_date - CURRENT_DATE) AS days_remaining,
    CASE 
        WHEN r.due_date < CURRENT_DATE THEN 'overdue'
        WHEN (r.due_date - CURRENT_DATE) <= 7 THEN 'imminent'
        WHEN (r.due_date - CURRENT_DATE) <= 30 THEN 'upcoming'
        ELSE 'future'
    END AS urgency_level,
    r.created_at
FROM reminders r
JOIN pets p ON r.pet_id = p.id
WHERE r.status IN ('pending', 'snoozed');

-- Vista: Resumen de salud consolidado por mascota
CREATE OR REPLACE VIEW vw_pet_health_summary AS
SELECT 
    p.id AS pet_id,
    p.name AS pet_name,
    p.user_id,
    COUNT(e.id) AS total_events,
    COUNT(CASE WHEN e.type = 'vaccine' THEN 1 END) AS total_vaccines,
    COUNT(CASE WHEN e.type = 'tick' THEN 1 END) AS total_tick_treatments,
    COUNT(CASE WHEN e.type = 'dewormer' THEN 1 END) AS total_dewormers,
    COUNT(CASE WHEN e.type = 'illness' THEN 1 END) AS total_illness_reports,
    MAX(CASE WHEN e.type = 'vaccine' THEN e.event_date END) AS last_vaccine_date,
    MAX(CASE WHEN e.type = 'tick' THEN e.event_date END) AS last_tick_date,
    MAX(CASE WHEN e.type = 'dewormer' THEN e.event_date END) AS last_dewormer_date
FROM pets p
LEFT JOIN events e ON p.id = e.pet_id
GROUP BY p.id, p.name, p.user_id;
