process.env.NODE_ENV = 'test';
const { test, describe, before, after } = require('node:test');
const assert = require('node:assert');
const http = require('http');
const app = require('../src/app');

let server;
let baseUrl;
let authToken = '';
let createdPetId = '';
let createdEventId = '';
let reminderId = '';

before(async () => {
  await new Promise((resolve) => {
    server = http.createServer(app);
    server.listen(0, () => {
      const port = server.address().port;
      baseUrl = `http://127.0.0.1:${port}`;
      resolve();
    });
  });
});

after(async () => {
  if (server) {
    await new Promise((resolve) => server.close(resolve));
  }
});

async function request(path, options = {}) {
  const url = `${baseUrl}${path}`;
  const headers = {
    'Content-Type': 'application/json',
    ...(authToken ? { 'Authorization': `Bearer ${authToken}` } : {}),
    ...(options.headers || {})
  };

  const response = await fetch(url, {
    ...options,
    headers,
    body: options.body ? JSON.stringify(options.body) : undefined
  });

  const data = await response.json();
  return { status: response.status, data };
}

describe('Panas Pet Calendar API Test Suite', () => {
  test('Health check endpoint returns status ok', async () => {
    const res = await request('/api/health');
    assert.strictEqual(res.status, 200);
    assert.strictEqual(res.data.status, 'ok');
  });

  test('Auth: Login demo user returns valid JWT token', async () => {
    const res = await request('/api/auth/login', {
      method: 'POST',
      body: {
        email: 'mateo@panas.app',
        password: 'panas123'
      }
    });

    assert.strictEqual(res.status, 200);
    assert.strictEqual(res.data.success, true);
    assert.ok(res.data.data.token);
    assert.strictEqual(res.data.data.user.email, 'mateo@panas.app');
    authToken = res.data.data.token;
  });

  test('Auth: Get current profile (/api/auth/me)', async () => {
    const res = await request('/api/auth/me');
    assert.strictEqual(res.status, 200);
    assert.strictEqual(res.data.data.user.email, 'mateo@panas.app');
  });

  test('Pets: List pets returns Paris & Perla with events', async () => {
    const res = await request('/api/pets');
    assert.strictEqual(res.status, 200);
    assert.strictEqual(res.data.success, true);
    assert.ok(Array.isArray(res.data.data.pets));
    assert.ok(res.data.data.pets.length >= 2);
    
    const paris = res.data.data.pets.find(p => p.name === 'Paris');
    assert.ok(paris);
    assert.strictEqual(paris.species, 'dog');
  });

  test('Pets: Create a new pet', async () => {
    const res = await request('/api/pets', {
      method: 'POST',
      body: {
        name: 'Coco',
        species: 'dog',
        breed: 'Poodle Mini',
        birthdate: '2023-05-10',
        weight_kg: 2.8,
        color: '#8b5cf6',
        notes: 'Cachorrito juguetón'
      }
    });

    assert.strictEqual(res.status, 201);
    assert.strictEqual(res.data.data.pet.name, 'Coco');
    createdPetId = res.data.data.pet.id;
    assert.ok(createdPetId);
  });

  test('Events: Create a vaccine event with next booster date', async () => {
    const res = await request('/api/events', {
      method: 'POST',
      body: {
        pet_id: createdPetId,
        type: 'vaccine',
        event_date: '2026-08-20',
        payload: {
          vaccine_name: 'Séxtuple / Polivalente (DAPP)',
          dose_type: 'Refuerzo Anual',
          next_booster_date: '2027-08-20',
          clinic_vet: 'Clínica San Francisco',
          lot_number: 'LOT-9988'
        },
        notes: 'Vacuna anual aplicada con éxito'
      }
    });

    assert.strictEqual(res.status, 201);
    assert.strictEqual(res.data.data.event.type, 'vaccine');
    createdEventId = res.data.data.event.id;
  });

  test('Reminders: Active reminders list includes automatic vaccine booster reminder', async () => {
    const res = await request('/api/reminders');
    assert.strictEqual(res.status, 200);
    assert.strictEqual(res.data.success, true);
    assert.ok(res.data.data.reminders.length > 0);

    const boosterReminder = res.data.data.reminders.find(r => r.event_id === createdEventId);
    assert.ok(boosterReminder);
    reminderId = boosterReminder.id;
  });

  test('Reminders: Snooze reminder by 14 days', async () => {
    const res = await request(`/api/reminders/${reminderId}/snooze`, {
      method: 'POST',
      body: { days: 14 }
    });

    assert.strictEqual(res.status, 200);
    assert.strictEqual(res.data.data.reminder.status, 'snoozed');
  });

  test('AI: OCR Vaccine Card parser returns structured data', async () => {
    const res = await request('/api/ai/ocr/vaccine-card', {
      method: 'POST',
      body: {
        pet_id: createdPetId,
        image_url: 'https://storage.panas.app/carnet-paris.jpg'
      }
    });

    assert.strictEqual(res.status, 200);
    assert.strictEqual(res.data.data.detected_type, 'vaccine');
    assert.ok(res.data.data.vaccine_name);
    assert.ok(res.data.data.confidence_score > 0.9);
  });

  test('AI: Health consultation triage analyzes symptoms', async () => {
    const res = await request('/api/ai/health/consult', {
      method: 'POST',
      body: {
        pet_id: createdPetId,
        current_symptoms: 'Paris presentó vómito leve en la mañana pero está activa',
        species: 'dog',
        breed: 'Caniche'
      }
    });

    assert.strictEqual(res.status, 200);
    assert.strictEqual(res.data.success, true);
    assert.strictEqual(res.data.data.severity_level, 'leve');
    assert.ok(Array.isArray(res.data.data.immediate_recommendations));
  });

  test('Pets: Clean up test pet', async () => {
    const res = await request(`/api/pets/${createdPetId}`, {
      method: 'DELETE'
    });

    assert.strictEqual(res.status, 200);
  });

  test('Auth: Google demo sign-in returns JWT and google provider', async () => {
    const res = await request('/api/auth/google', {
      method: 'POST',
      body: {
        demo_profile: {
          name: 'Google Tester',
          email: 'google.tester@panas.app'
        },
        plan: 'pro'
      }
    });

    assert.strictEqual(res.status, 200);
    assert.strictEqual(res.data.success, true);
    assert.ok(res.data.data.token);
    assert.strictEqual(res.data.data.user.provider, 'google');
    assert.strictEqual(res.data.data.user.plan, 'pro');
  });
});
