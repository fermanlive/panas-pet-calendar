const { Pool, types } = require('pg');
const env = require('./env');

// Return PostgreSQL DATE (OID 1082) as 'YYYY-MM-DD' strings without timezone shifts
types.setTypeParser(1082, (val) => val);

let pool = null;
let isConnected = false;

const hasExplicitRemoteDb = Boolean(
  process.env.DATABASE_URL &&
  !process.env.DATABASE_URL.includes('localhost') &&
  !process.env.DATABASE_URL.includes('127.0.0.1') &&
  env.NODE_ENV !== 'test'
);

// Inicialización de pool de PostgreSQL
if (env.NODE_ENV !== 'test') {
  try {
    const needsSsl =
      env.DATABASE_URL.includes('sslmode=require') ||
      env.DATABASE_URL.includes('.neon.tech');

    // Normalize connection string so pg SSL options are honored cleanly
    const cleanUrl = needsSsl
      ? env.DATABASE_URL.replace(/[?&]channel_binding=require/g, '')
      : env.DATABASE_URL;

    pool = new Pool({
      connectionString: cleanUrl,
      ssl: needsSsl ? { rejectUnauthorized: false } : false,
      max: 10,
      idleTimeoutMillis: 30000,
      connectionTimeoutMillis: 15000,
    });

    pool.on('error', (err) => {
      console.error('⚠️ [PostgreSQL Pool Error]:', err.message);
    });
  } catch (err) {
    console.warn('⚠️ [PostgreSQL]: No se pudo instanciar el Pool directo:', err.message);
  }
}

// Almacén en memoria (Fallback y desarrollo sin servidor PostgreSQL activo)
const memoryStore = {
  users: [
    {
      id: 'a0000000-0000-0000-0000-000000000001',
      name: 'Carolina & Mateo',
      email: 'mateo@panas.app',
      password_hash: '$2a$10$ZotbRDBZzRz5Vgs/GNXx7OTTheHhQpDx.AOUqAw/Ucy2QIqX487y6', // panas123
      plan: 'pro',
      phone: '+573001234567',
      notification_preferences: { email: true, push: true, whatsapp: true },
      created_at: new Date('2026-01-01T00:00:00Z'),
      updated_at: new Date('2026-01-01T00:00:00Z')
    }
  ],
  pets: [
    {
      id: 'b0000000-0000-0000-0000-000000000001',
      user_id: 'a0000000-0000-0000-0000-000000000001',
      name: 'Paris',
      species: 'dog',
      breed: 'Caniche / French Poodle',
      birthdate: '2020-04-10',
      weight_kg: 4.20,
      color: '#f59e0b',
      photo_url: '/mascotas-panas.jpg',
      microchip_id: '981098123456789',
      is_sterilized: true,
      notes: 'Perrita blanca muy dulce, lleva moñito rosado y adora los paseos matutinos.',
      created_at: new Date('2026-01-01T00:00:00Z'),
      updated_at: new Date('2026-01-01T00:00:00Z')
    },
    {
      id: 'b0000000-0000-0000-0000-000000000002',
      user_id: 'a0000000-0000-0000-0000-000000000001',
      name: 'Perla',
      species: 'dog',
      breed: 'Caniche / French Poodle Toy',
      birthdate: '2022-06-15',
      weight_kg: 3.10,
      color: '#ec4899',
      photo_url: '/mascotas-panas.jpg',
      microchip_id: '981098987654321',
      is_sterilized: true,
      notes: 'Inseparable de Paris, súper consentida, juguetona y con moñito rosa.',
      created_at: new Date('2026-01-01T00:00:00Z'),
      updated_at: new Date('2026-01-01T00:00:00Z')
    }
  ],
  events: [
    {
      id: 'c0000000-0000-0000-0000-000000000001',
      pet_id: 'b0000000-0000-0000-0000-000000000001',
      user_id: 'a0000000-0000-0000-0000-000000000001',
      type: 'vaccine',
      event_date: '2025-09-10',
      payload: {
        vaccine_name: 'Séxtuple / Polivalente (DAPP)',
        dose_type: 'Refuerzo Anual',
        application_date: '2025-09-10',
        next_booster_date: '2026-09-10',
        clinic_vet: 'Clínica Veterinaria San Francisco',
        vet_license: 'VET-COL-4519',
        lot_number: 'A192B88'
      },
      notes: 'Vacunación anual al día sin reacciones adversas',
      created_at: new Date('2025-09-10T10:00:00Z'),
      updated_at: new Date('2025-09-10T10:00:00Z')
    },
    {
      id: 'c0000000-0000-0000-0000-000000000002',
      pet_id: 'b0000000-0000-0000-0000-000000000001',
      user_id: 'a0000000-0000-0000-0000-000000000001',
      type: 'tick',
      event_date: '2026-08-01',
      payload: {
        product_name: 'Bravecto 10-20kg',
        duration_months: 3,
        application_date: '2026-08-01',
        next_dose_date: '2026-11-01',
        weight_range: '10-20 kg'
      },
      notes: 'Tableta masticable administrada con el desayuno',
      created_at: new Date('2026-08-01T08:00:00Z'),
      updated_at: new Date('2026-08-01T08:00:00Z')
    },
    {
      id: 'c0000000-0000-0000-0000-000000000003',
      pet_id: 'b0000000-0000-0000-0000-000000000001',
      user_id: 'a0000000-0000-0000-0000-000000000001',
      type: 'food',
      event_date: '2026-08-10',
      payload: {
        brand: 'Royal Canin Mini Adult',
        food_type: 'Croquetas secas',
        weight_kg: 3.5,
        price_cop: 68000,
        daily_portion_g: 120,
        estimated_empty_date: '2026-09-15'
      },
      notes: 'Compra en tienda local',
      created_at: new Date('2026-08-10T12:00:00Z'),
      updated_at: new Date('2026-08-10T12:00:00Z')
    },
    {
      id: 'c0000000-0000-0000-0000-000000000004',
      pet_id: 'b0000000-0000-0000-0000-000000000002',
      user_id: 'a0000000-0000-0000-0000-000000000001',
      type: 'dewormer',
      event_date: '2026-07-20',
      payload: {
        product_name: 'Drontal Plus',
        dose_amount: '1/2 tableta',
        application_date: '2026-07-20',
        next_dose_date: '2026-10-20'
      },
      notes: 'Dosis calculada para 3.1 kg',
      created_at: new Date('2026-07-20T09:00:00Z'),
      updated_at: new Date('2026-07-20T09:00:00Z')
    },
    {
      id: 'c0000000-0000-0000-0000-000000000005',
      pet_id: 'b0000000-0000-0000-0000-000000000002',
      user_id: 'a0000000-0000-0000-0000-000000000001',
      type: 'vaccine',
      event_date: '2026-01-15',
      payload: {
        vaccine_name: 'Antirrábica (Rabia)',
        dose_type: 'Refuerzo Anual',
        application_date: '2026-01-15',
        next_booster_date: '2027-01-15',
        clinic_vet: 'Dr. Alejandro Morales',
        lot_number: 'RAB-2026-99'
      },
      notes: 'Certificado de vacunación guardado',
      created_at: new Date('2026-01-15T11:00:00Z'),
      updated_at: new Date('2026-01-15T11:00:00Z')
    },
    {
      id: 'c0000000-0000-0000-0000-000000000006',
      pet_id: 'b0000000-0000-0000-0000-000000000002',
      user_id: 'a0000000-0000-0000-0000-000000000001',
      type: 'treatment',
      event_date: '2026-08-05',
      payload: {
        treatment_name: 'Baño & Corte Poodle con Moñito Rosa',
        start_date: '2026-08-05',
        end_date: '2026-08-05',
        instructions: 'Corte higiénico y arreglo de moños. Quedó hermosa.'
      },
      notes: 'Spa canino completado',
      created_at: new Date('2026-08-05T14:00:00Z'),
      updated_at: new Date('2026-08-05T14:00:00Z')
    }
  ],
  reminders: [
    {
      id: 'd0000000-0000-0000-0000-000000000001',
      pet_id: 'b0000000-0000-0000-0000-000000000001',
      user_id: 'a0000000-0000-0000-0000-000000000001',
      event_id: 'c0000000-0000-0000-0000-000000000001',
      type: 'vaccine_booster',
      title: 'Refuerzo Anual Séxtuple para Paris',
      description: 'Vence en 20 días. Agendar cita en Clínica Veterinaria San Francisco.',
      due_date: '2026-09-10',
      status: 'pending',
      snoozed_until: null,
      alert_metadata: { days_notice: [30, 15, 3, 0], target_dose: 'Refuerzo Anual' },
      created_at: new Date('2025-09-10T10:00:00Z'),
      updated_at: new Date('2025-09-10T10:00:00Z')
    },
    {
      id: 'd0000000-0000-0000-0000-000000000002',
      pet_id: 'b0000000-0000-0000-0000-000000000002',
      user_id: 'a0000000-0000-0000-0000-000000000001',
      event_id: 'c0000000-0000-0000-0000-000000000004',
      type: 'deworming',
      title: 'Próxima Desparasitación Perla (Drontal Plus)',
      description: 'Administrar 1/2 tableta según peso de 3.1kg',
      due_date: '2026-10-20',
      status: 'pending',
      snoozed_until: null,
      alert_metadata: { product: 'Drontal Plus' },
      created_at: new Date('2026-07-20T09:00:00Z'),
      updated_at: new Date('2026-07-20T09:00:00Z')
    }
  ],
  ai_consultations: []
};

async function testConnection() {
  if (!pool) return false;
  try {
    const client = await pool.connect();
    await client.query('SELECT 1');
    client.release();
    isConnected = true;
    console.log('✅ [PostgreSQL]: Conexión exitosa a la base de datos.');
    return true;
  } catch (error) {
    isConnected = false;
    console.warn(`ℹ️ [PostgreSQL]: No hay base de datos activa (${error.message}). Modo almacén en memoria listo para desarrollo.`);
    return false;
  }
}

module.exports = {
  pool,
  testConnection,
  isDbConnected: () => isConnected || (hasExplicitRemoteDb && Boolean(pool)),
  memoryStore
};
