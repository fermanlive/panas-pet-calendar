-- ============================================================================
-- Panas Pet Calendar — PostgreSQL Seed Data
-- ============================================================================

-- 1. Insertar Usuario Demo
INSERT INTO users (id, name, email, password_hash, plan, phone, notification_preferences)
VALUES (
    'a0000000-0000-0000-0000-000000000001',
    'Carolina & Mateo',
    'mateo@panas.app',
    -- Hash para 'panas123'
    '$2a$10$ZotbRDBZzRz5Vgs/GNXx7OTTheHhQpDx.AOUqAw/Ucy2QIqX487y6',
    'pro',
    '+573001234567',
    '{"email": true, "push": true, "whatsapp": true}'::jsonb
) ON CONFLICT (email) DO NOTHING;

-- 2. Insertar Mascotas (Paris y Perla)
INSERT INTO pets (id, user_id, name, species, breed, birthdate, weight_kg, color, photo_url, microchip_id, is_sterilized, notes)
VALUES 
(
    'b0000000-0000-0000-0000-000000000001',
    'a0000000-0000-0000-0000-000000000001',
    'Paris',
    'dog',
    'Caniche / French Poodle',
    '2020-04-10',
    4.20,
    '#f59e0b',
    '/mascotas-panas.jpg',
    '981098123456789',
    TRUE,
    'Perrita blanca muy dulce, lleva moñito rosado y adora los paseos matutinos.'
),
(
    'b0000000-0000-0000-0000-000000000002',
    'a0000000-0000-0000-0000-000000000001',
    'Perla',
    'dog',
    'Caniche / French Poodle Toy',
    '2022-06-15',
    3.10,
    '#ec4899',
    '/mascotas-panas.jpg',
    '981098987654321',
    TRUE,
    'Inseparable de Paris, súper consentida, juguetona y con moñito rosa.'
) ON CONFLICT (id) DO NOTHING;

-- 3. Insertar Eventos Clínicos e Historial
INSERT INTO events (id, pet_id, user_id, type, event_date, payload, notes)
VALUES
-- Paris: Vacuna Séxtuple
(
    'c0000000-0000-0000-0000-000000000001',
    'b0000000-0000-0000-0000-000000000001',
    'a0000000-0000-0000-0000-000000000001',
    'vaccine',
    '2025-09-10',
    '{
        "vaccine_name": "Séxtuple / Polivalente (DAPP)",
        "dose_type": "Refuerzo Anual",
        "application_date": "2025-09-10",
        "next_booster_date": "2026-09-10",
        "clinic_vet": "Clínica Veterinaria San Francisco",
        "vet_license": "VET-COL-4519",
        "lot_number": "A192B88"
    }'::jsonb,
    'Vacunación anual al día sin reacciones adversas'
),
-- Paris: Antipulgas Bravecto
(
    'c0000000-0000-0000-0000-000000000002',
    'b0000000-0000-0000-0000-000000000001',
    'a0000000-0000-0000-0000-000000000001',
    'tick',
    '2026-08-01',
    '{
        "product_name": "Bravecto 10-20kg",
        "duration_months": 3,
        "application_date": "2026-08-01",
        "next_dose_date": "2026-11-01",
        "weight_range": "10-20 kg"
    }'::jsonb,
    'Tableta masticable administrada con el desayuno'
),
-- Paris: Nutrición Royal Canin
(
    'c0000000-0000-0000-0000-000000000003',
    'b0000000-0000-0000-0000-000000000001',
    'a0000000-0000-0000-0000-000000000001',
    'food',
    '2026-08-10',
    '{
        "brand": "Royal Canin Mini Adult",
        "food_type": "Croquetas secas",
        "weight_kg": 3.5,
        "price_cop": 68000,
        "daily_portion_g": 120,
        "estimated_empty_date": "2026-09-15"
    }'::jsonb,
    'Compra en tienda local'
),
-- Perla: Desparasitante Drontal
(
    'c0000000-0000-0000-0000-000000000004',
    'b0000000-0000-0000-0000-000000000002',
    'a0000000-0000-0000-0000-000000000001',
    'dewormer',
    '2026-07-20',
    '{
        "product_name": "Drontal Plus",
        "dose_amount": "1/2 tableta",
        "application_date": "2026-07-20",
        "next_dose_date": "2026-10-20"
    }'::jsonb,
    'Dosis calculada para 3.1 kg'
),
-- Perla: Vacuna Antirrábica
(
    'c0000000-0000-0000-0000-000000000005',
    'b0000000-0000-0000-0000-000000000002',
    'a0000000-0000-0000-0000-000000000001',
    'vaccine',
    '2026-01-15',
    '{
        "vaccine_name": "Antirrábica (Rabia)",
        "dose_type": "Refuerzo Anual",
        "application_date": "2026-01-15",
        "next_booster_date": "2027-01-15",
        "clinic_vet": "Dr. Alejandro Morales",
        "lot_number": "RAB-2026-99"
    }'::jsonb,
    'Certificado de vacunación guardado'
),
-- Perla: Peluquería & Moñito
(
    'c0000000-0000-0000-0000-000000000006',
    'b0000000-0000-0000-0000-000000000002',
    'a0000000-0000-0000-0000-000000000001',
    'treatment',
    '2026-08-05',
    '{
        "treatment_name": "Baño & Corte Poodle con Moñito Rosa",
        "start_date": "2026-08-05",
        "end_date": "2026-08-05",
        "instructions": "Corte higiénico y arreglo de moños. Quedó hermosa."
    }'::jsonb,
    'Spa canino completado'
) ON CONFLICT (id) DO NOTHING;

-- 4. Insertar Recordatorios Preventivos Activos
INSERT INTO reminders (id, pet_id, user_id, event_id, type, title, description, due_date, status, alert_metadata)
VALUES
(
    'd0000000-0000-0000-0000-000000000001',
    'b0000000-0000-0000-0000-000000000001',
    'a0000000-0000-0000-0000-000000000001',
    'c0000000-0000-0000-0000-000000000001',
    'vaccine_booster',
    'Refuerzo Anual Séxtuple para Paris',
    'Vence en 20 días. Agendar cita en Clínica Veterinaria San Francisco.',
    '2026-09-10',
    'pending',
    '{"days_notice": [30, 15, 3, 0], "target_dose": "Refuerzo Anual"}'::jsonb
),
(
    'd0000000-0000-0000-0000-000000000002',
    'b0000000-0000-0000-0000-000000000002',
    'a0000000-0000-0000-0000-000000000001',
    'c0000000-0000-0000-0000-000000000004',
    'deworming',
    'Próxima Desparasitación Perla (Drontal Plus)',
    'Administrar 1/2 tableta según peso de 3.1kg',
    '2026-10-20',
    'pending',
    '{"product": "Drontal Plus"}'::jsonb
) ON CONFLICT (id) DO NOTHING;
