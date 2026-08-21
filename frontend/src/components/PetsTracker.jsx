import { useState, useEffect } from 'react';
import {
  PlusCircle, Edit2, Trash2,
  Pill, Bug,
  Apple, Thermometer, Syringe,
  Sparkles, Search, Cake, ShieldCheck
} from 'lucide-react';
import Dialog from './Dialog';
import CustomCalendar from './CustomCalendar';

// ── localStorage helpers ──────────────────────────────────────
const LS_PETS = 'petcar_pets';
const LS_EVENTS = 'petcar_pet_events';
const load = (key, def) => { try { return JSON.parse(localStorage.getItem(key)) ?? def; } catch { return def; } };
const save = (key, val) => localStorage.setItem(key, JSON.stringify(val));
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2);
const today = () => new Date().toISOString().slice(0, 10);

// Default sample data inspired by the user's poodles
const DEFAULT_PETS = [
  {
    id: 'pet_paris',
    name: 'Paris',
    species: 'dog',
    breed: 'Caniche / French Poodle',
    birthdate: '2020-04-10',
    color: '#f59e0b',
    photoUrl: '/mascotas-panas.jpg',
    notes: 'Perrita blanca muy dulce, lleva moñito rosado y adora los paseos matutinos.'
  },
  {
    id: 'pet_perla',
    name: 'Perla',
    species: 'dog',
    breed: 'Caniche / French Poodle Toy',
    birthdate: '2022-06-15',
    color: '#ec4899',
    photoUrl: '/mascotas-panas.jpg',
    notes: 'Inseparable de Paris, súper consentida, juguetona y con moñito rosa.'
  }
];

const DEFAULT_EVENTS = [
  {
    id: 'ev_0',
    petId: 'pet_paris',
    type: 'vaccine',
    date: '2025-09-10',
    vaccineName: 'Séxtuple / Polivalente (DAPP)',
    vaccineDose: 'Refuerzo Anual',
    nextVaccineDate: '2026-09-10',
    vaccineVet: 'Clínica Veterinaria San Francisco',
    foodBrand: '', foodType: 'Croquetas secas', foodWeight: '', foodPrice: '',
    product: '', nextDoseDate: '', illnessSubtype: 'Diarrea', illnessNotes: '',
    treatmentName: '', treatmentStart: '2025-09-10', treatmentEnd: '', treatmentNotes: ''
  },
  {
    id: 'ev_1',
    petId: 'pet_paris',
    type: 'tick',
    date: '2026-08-01',
    product: 'Bravecto 10-20kg',
    nextDoseDate: '2026-11-01',
    vaccineName: '', vaccineDose: '', nextVaccineDate: '', vaccineVet: '',
    foodBrand: '', foodType: 'Croquetas secas', foodWeight: '', foodPrice: '',
    illnessSubtype: 'Diarrea', illnessNotes: '',
    treatmentName: '', treatmentStart: '2026-08-01', treatmentEnd: '', treatmentNotes: ''
  },
  {
    id: 'ev_2',
    petId: 'pet_paris',
    type: 'food',
    date: '2026-08-10',
    foodBrand: 'Royal Canin Mini Adult',
    foodType: 'Croquetas secas',
    foodWeight: '3.5 kg',
    foodPrice: '68000',
    vaccineName: '', vaccineDose: '', nextVaccineDate: '', vaccineVet: '',
    product: '', nextDoseDate: '',
    illnessSubtype: 'Diarrea', illnessNotes: '',
    treatmentName: '', treatmentStart: '2026-08-10', treatmentEnd: '', treatmentNotes: ''
  },
  {
    id: 'ev_3',
    petId: 'pet_perla',
    type: 'dewormer',
    date: '2026-07-20',
    product: 'Drontal Plus',
    nextDoseDate: '2026-10-20',
    vaccineName: '', vaccineDose: '', nextVaccineDate: '', vaccineVet: '',
    foodBrand: '', foodType: 'Croquetas secas', foodWeight: '', foodPrice: '',
    illnessSubtype: 'Diarrea', illnessNotes: '',
    treatmentName: '', treatmentStart: '2026-07-20', treatmentEnd: '', treatmentNotes: ''
  },
  {
    id: 'ev_4',
    petId: 'pet_perla',
    type: 'vaccine',
    date: '2026-01-15',
    vaccineName: 'Antirrábica (Rabia)',
    vaccineDose: 'Refuerzo Anual',
    nextVaccineDate: '2027-01-15',
    vaccineVet: 'Dr. Alejandro Morales',
    foodBrand: '', foodType: 'Croquetas secas', foodWeight: '', foodPrice: '',
    product: '', nextDoseDate: '', illnessSubtype: 'Diarrea', illnessNotes: '',
    treatmentName: '', treatmentStart: '2026-01-15', treatmentEnd: '', treatmentNotes: ''
  },
  {
    id: 'ev_5',
    petId: 'pet_perla',
    type: 'treatment',
    date: '2026-08-05',
    treatmentName: 'Baño & Corte Poodle con Moñito Rosa',
    treatmentStart: '2026-08-05',
    treatmentEnd: '2026-08-05',
    treatmentNotes: 'Corte higiénico y arreglo de moños. Quedó hermosa.',
    vaccineName: '', vaccineDose: '', nextVaccineDate: '', vaccineVet: '',
    foodBrand: '', foodType: 'Croquetas secas', foodWeight: '', foodPrice: '',
    product: '', nextDoseDate: '',
    illnessSubtype: 'Diarrea', illnessNotes: ''
  }
];

// ── Constants ─────────────────────────────────────────────────
const SPECIES = [
  { value: 'dog', label: 'Perro', emoji: '🐶' },
  { value: 'cat', label: 'Gato', emoji: '🐱' },
  { value: 'rabbit', label: 'Conejo', emoji: '🐰' },
  { value: 'bird', label: 'Pájaro', emoji: '🐦' },
  { value: 'other', label: 'Otro', emoji: '🐾' },
];

const PET_COLORS = [
  '#f59e0b', '#ec4899', '#f97316', '#ef4444', '#0ea5e9',
  '#22c55e', '#10b981', '#8b5cf6', '#64748b', '#78716c',
];

const EVENT_TYPES = {
  vaccine:   { label: 'Vacunas', dotClass: 'dot-vaccine', iconClass: 'event-icon-vaccine', icon: <Syringe size={15} />, emoji: '💉', color: '#6366f1' },
  tick:      { label: 'Antipulgas', dotClass: 'dot-tick', iconClass: 'event-icon-tick', icon: <Bug size={15} />, emoji: '🐛', color: '#f59e0b' },
  dewormer:  { label: 'Desparasitante', dotClass: 'dot-dewormer', iconClass: 'event-icon-dewormer', icon: <Pill size={15} />, emoji: '💊', color: '#3b82f6' },
  food:      { label: 'Comida', dotClass: 'dot-food', iconClass: 'event-icon-food', icon: <Apple size={15} />, emoji: '🍗', color: '#10b981' },
  illness:   { label: 'Enfermedad', dotClass: 'dot-illness', iconClass: 'event-icon-illness', icon: <Thermometer size={15} />, emoji: '🩺', color: '#ef4444' },
  treatment: { label: 'Tratamiento', dotClass: 'dot-treatment', iconClass: 'event-icon-treatment', icon: <ShieldCheck size={15} />, emoji: '🩹', color: '#ec4899' },
};

const VACCINE_NAMES = [
  'Séxtuple / Polivalente (DAPP)',
  'Antirrábica (Rabia)',
  'Tos de las Perreras (KC / Bordetella)',
  'Giardia',
  'Leptospirosis',
  'Triple Felina (Gatos)',
  'Leucemia Felina FeLV (Gatos)',
  'Otra vacuna'
];

const VACCINE_DOSES = ['Refuerzo Anual', '1ra Dosis (Cachorro/Iniciación)', '2da Dosis', '3ra Dosis', 'Refuerzo Semestral'];

const ILLNESS_SUBTYPES = ['Diarrea', 'Vómito', 'Fiebre', 'Letargo', 'Inapetencia', 'Alergia en piel', 'Otro'];
const FOOD_TYPES = ['Croquetas secas', 'Comida húmeda', 'BARF / Natural', 'Snacks & Premios', 'Dieta médica', 'Otro'];

// ── Empty factories ───────────────────────────────────────────
const emptyPet = () => ({
  id: uid(),
  name: '',
  species: 'dog',
  breed: '',
  birthdate: '',
  color: PET_COLORS[0],
  photoUrl: '/mascotas-panas.jpg',
  notes: '',
});

const emptyEvent = (type = 'vaccine', petId = '') => ({
  id: uid(),
  petId,
  type,
  date: today(),
  vaccineName: 'Séxtuple / Polivalente (DAPP)',
  vaccineDose: 'Refuerzo Anual',
  nextVaccineDate: '',
  vaccineVet: '',
  foodBrand: '',
  foodType: 'Croquetas secas',
  foodWeight: '',
  foodPrice: '',
  product: '',
  nextDoseDate: '',
  illnessSubtype: 'Diarrea',
  illnessNotes: '',
  treatmentName: '',
  treatmentStart: today(),
  treatmentEnd: '',
  treatmentNotes: '',
});

// ── Helpers ───────────────────────────────────────────────────
const formatDate = (str) => {
  if (!str) return '';
  const [y, m, d] = str.split('-');
  return `${d}/${m}/${y}`;
};

const getSpecies = (s) => SPECIES.find(x => x.value === s) || SPECIES[4];

const calcAge = (birthdate) => {
  if (!birthdate) return null;
  const birth = new Date(birthdate);
  const now = new Date();
  let years = now.getFullYear() - birth.getFullYear();
  let months = now.getMonth() - birth.getMonth();
  if (now.getDate() < birth.getDate()) months--;
  if (months < 0) { years--; months += 12; }
  if (years === 0) return `${months} mes${months !== 1 ? 'es' : ''}`;
  return `${years} año${years !== 1 ? 's' : ''}${months > 0 ? ` ${months}m` : ''}`;
};

const getRelativeTimeBadge = (dateStr) => {
  if (!dateStr) return null;
  const target = new Date(dateStr);
  const now = new Date();
  const diffDays = Math.ceil((target - now) / (1000 * 60 * 60 * 24));

  if (diffDays < 0) {
    const abs = Math.abs(diffDays);
    if (abs === 1) return 'Ayer';
    if (abs < 30) return `Hace ${abs} días`;
    const months = Math.floor(abs / 30);
    return `Hace ${months} mes${months > 1 ? 'es' : ''}`;
  } else if (diffDays === 0) {
    return '¡Hoy!';
  } else if (diffDays === 1) {
    return 'Mañana';
  } else {
    return `En ${diffDays} días`;
  }
};

const eventLabel = (ev) => {
  switch (ev.type) {
    case 'vaccine':
      return `${ev.vaccineName || 'Vacuna'} · ${ev.vaccineDose || 'Dosis'}${ev.nextVaccineDate ? ` · Próximo refuerzo: ${formatDate(ev.nextVaccineDate)}` : ''}${ev.vaccineVet ? ` · Clínica/Vet: ${ev.vaccineVet}` : ''}`;
    case 'food':
      return `${ev.foodBrand || 'Comida'} · ${ev.foodType}${ev.foodWeight ? ` · ${ev.foodWeight}` : ''}${ev.foodPrice ? ` · $${Number(ev.foodPrice).toLocaleString('es-CO')}` : ''}`;
    case 'tick':
      return `Antipulgas & Garrapatas${ev.product ? `: ${ev.product}` : ''}${ev.nextDoseDate ? ` (Próxima: ${formatDate(ev.nextDoseDate)})` : ''}`;
    case 'dewormer':
      return `Desparasitante${ev.product ? `: ${ev.product}` : ''}${ev.nextDoseDate ? ` (Próxima: ${formatDate(ev.nextDoseDate)})` : ''}`;
    case 'illness':
      return `${ev.illnessSubtype}${ev.illnessNotes ? ` — ${ev.illnessNotes}` : ''}`;
    case 'treatment':
      return `${ev.treatmentName || 'Tratamiento'}${ev.treatmentEnd ? ` (hasta ${formatDate(ev.treatmentEnd)})` : ''}`;
    default:
      return ev.type;
  }
};

// ================================================================
// PetForm Component
// ================================================================
function PetForm({ data, onChange }) {
  if (!data) return null;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      <div className="form-group">
        <label className="form-label">Nombre del Pana *</label>
        <input
          className="form-input"
          value={data.name}
          onChange={e => onChange({ ...data, name: e.target.value })}
          placeholder="ej. Paris, Perla, Milo"
          autoFocus
          required
        />
      </div>

      <div className="form-row">
        <div className="form-group">
          <label className="form-label">Especie</label>
          <select
            className="form-select"
            value={data.species}
            onChange={e => onChange({ ...data, species: e.target.value })}
          >
            {SPECIES.map(s => <option key={s.value} value={s.value}>{s.emoji} {s.label}</option>)}
          </select>
        </div>
        <div className="form-group">
          <label className="form-label">Raza</label>
          <input
            className="form-input"
            value={data.breed}
            onChange={e => onChange({ ...data, breed: e.target.value })}
            placeholder="ej. Caniche / French Poodle"
          />
        </div>
      </div>

      <div className="form-row">
        <div className="form-group">
          <label className="form-label">Fecha de Nacimiento / Adopción</label>
          <input
            className="form-input"
            type="date"
            value={data.birthdate}
            onChange={e => onChange({ ...data, birthdate: e.target.value })}
          />
        </div>

        <div className="form-group">
          <label className="form-label">Foto de Perfil</label>
          <select
            className="form-select"
            value={data.photoUrl || '/mascotas-panas.jpg'}
            onChange={e => onChange({ ...data, photoUrl: e.target.value })}
          >
            <option value="/mascotas-panas.jpg">🐩 Foto Panas (Caniches Blancas)</option>
            <option value="https://images.unsplash.com/photo-1583511655857-d19b40a7a54e?w=400">🐶 Perro Dorado / Retriever</option>
            <option value="https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?w=400">🐱 Gato Atigrado</option>
            <option value="https://images.unsplash.com/photo-1537151608828-ea2b11777ee8?w=400">🐕 Cachorro Juguetón</option>
          </select>
        </div>
      </div>

      <div className="form-group">
        <label className="form-label">Color Distintivo</label>
        <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap', marginTop: '0.25rem' }}>
          {PET_COLORS.map(c => (
            <button
              key={c}
              type="button"
              style={{
                width: 32, height: 32, borderRadius: '50%',
                background: c, border: data.color === c ? '3px solid #1a1a1a' : '2px solid white',
                boxShadow: data.color === c ? '0 0 0 2px var(--pets-400)' : 'var(--shadow-xs)',
                cursor: 'pointer', transition: 'transform 0.15s ease'
              }}
              onClick={() => onChange({ ...data, color: c })}
              aria-label={`Color ${c}`}
            />
          ))}
        </div>
      </div>

      <div className="form-group">
        <label className="form-label">Notas Especiales / Cuidados</label>
        <textarea
          className="form-textarea"
          rows={3}
          value={data.notes}
          onChange={e => onChange({ ...data, notes: e.target.value })}
          placeholder="Personalidad, alergias, moñitos favoritos o recomendaciones..."
        />
      </div>
    </div>
  );
}

// ================================================================
// EventForm Component
// ================================================================
function EventForm({ data, onChange }) {
  if (!data) return null;

  const addMonthsToNextDate = (months, field = 'nextDoseDate') => {
    const d = new Date(data.date || new Date());
    d.setMonth(d.getMonth() + months);
    onChange({ ...data, [field]: d.toISOString().slice(0, 10) });
  };

  const addYearsToNextDate = (years, field = 'nextVaccineDate') => {
    const d = new Date(data.date || new Date());
    d.setFullYear(d.getFullYear() + years);
    onChange({ ...data, [field]: d.toISOString().slice(0, 10) });
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      <div className="form-row">
        <div className="form-group">
          <label className="form-label">Tipo de Evento</label>
          <select
            className="form-select"
            value={data.type}
            onChange={e => onChange({ ...data, type: e.target.value })}
          >
            {Object.entries(EVENT_TYPES).map(([k, v]) => (
              <option key={k} value={k}>{v.emoji} {v.label}</option>
            ))}
          </select>
        </div>
        <div className="form-group">
          <label className="form-label">Fecha de Aplicación / Evento *</label>
          <input
            className="form-input"
            type="date"
            value={data.date}
            onChange={e => onChange({ ...data, date: e.target.value })}
            required
          />
        </div>
      </div>

      {/* Vaccine fields */}
      {data.type === 'vaccine' && (
        <>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Nombre de la Vacuna</label>
              <select
                className="form-select"
                value={data.vaccineName}
                onChange={e => onChange({ ...data, vaccineName: e.target.value })}
              >
                {VACCINE_NAMES.map(v => <option key={v} value={v}>{v}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Tipo de Dosis</label>
              <select
                className="form-select"
                value={data.vaccineDose}
                onChange={e => onChange({ ...data, vaccineDose: e.target.value })}
              >
                {VACCINE_DOSES.map(d => <option key={d} value={d}>{d}</option>)}
              </select>
            </div>
          </div>

          <div className="form-group">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <label className="form-label">Próximo Refuerzo / Revacunación</label>
              <div style={{ display: 'flex', gap: '0.4rem' }}>
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  style={{ fontSize: '0.72rem', padding: '0.15rem 0.5rem', color: 'var(--pets-500)', fontWeight: 700 }}
                  onClick={() => addYearsToNextDate(1, 'nextVaccineDate')}
                >
                  +1 Año (Anual)
                </button>
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  style={{ fontSize: '0.72rem', padding: '0.15rem 0.5rem' }}
                  onClick={() => addMonthsToNextDate(6, 'nextVaccineDate')}
                >
                  +6 Meses
                </button>
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  style={{ fontSize: '0.72rem', padding: '0.15rem 0.5rem' }}
                  onClick={() => addMonthsToNextDate(1, 'nextVaccineDate')}
                >
                  +1 Mes
                </button>
              </div>
            </div>
            <input
              className="form-input"
              type="date"
              value={data.nextVaccineDate}
              onChange={e => onChange({ ...data, nextVaccineDate: e.target.value })}
            />
          </div>

          <div className="form-group">
            <label className="form-label">Clínica Veterinaria o Profesional (opcional)</label>
            <input
              className="form-input"
              value={data.vaccineVet}
              onChange={e => onChange({ ...data, vaccineVet: e.target.value })}
              placeholder="ej. Dr. Morales · Clínica San Francisco"
            />
          </div>
        </>
      )}

      {/* Food fields */}
      {data.type === 'food' && (
        <>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Marca del Alimento</label>
              <input
                className="form-input"
                value={data.foodBrand}
                onChange={e => onChange({ ...data, foodBrand: e.target.value })}
                placeholder="ej. Royal Canin, Hill's, Taste of the Wild"
              />
            </div>
            <div className="form-group">
              <label className="form-label">Tipo de Comida</label>
              <select
                className="form-select"
                value={data.foodType}
                onChange={e => onChange({ ...data, foodType: e.target.value })}
              >
                {FOOD_TYPES.map(f => <option key={f} value={f}>{f}</option>)}
              </select>
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Peso Comprado</label>
              <input
                className="form-input"
                value={data.foodWeight}
                onChange={e => onChange({ ...data, foodWeight: e.target.value })}
                placeholder="ej. 3.5 kg, 15 lb"
              />
            </div>
            <div className="form-group">
              <label className="form-label">Costo en COP (opcional)</label>
              <input
                className="form-input"
                type="number"
                value={data.foodPrice}
                onChange={e => onChange({ ...data, foodPrice: e.target.value })}
                placeholder="ej. 68000"
                min="0"
              />
            </div>
          </div>
        </>
      )}

      {/* Tick & Dewormer */}
      {(data.type === 'tick' || data.type === 'dewormer') && (
        <>
          <div className="form-group">
            <label className="form-label">Nombre del Producto</label>
            <input
              className="form-input"
              value={data.product}
              onChange={e => onChange({ ...data, product: e.target.value })}
              placeholder={data.type === 'tick' ? 'ej. Bravecto, NexGard, Simparica' : 'ej. Drontal Plus, Total F'}
            />
          </div>
          <div className="form-group">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <label className="form-label">Próxima Dosis</label>
              <div style={{ display: 'flex', gap: '0.4rem' }}>
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  style={{ fontSize: '0.72rem', padding: '0.15rem 0.5rem' }}
                  onClick={() => addMonthsToNextDate(1, 'nextDoseDate')}
                >
                  +1 Mes
                </button>
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  style={{ fontSize: '0.72rem', padding: '0.15rem 0.5rem', color: 'var(--pets-500)', fontWeight: 700 }}
                  onClick={() => addMonthsToNextDate(3, 'nextDoseDate')}
                >
                  +3 Meses (Bravecto)
                </button>
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  style={{ fontSize: '0.72rem', padding: '0.15rem 0.5rem' }}
                  onClick={() => addMonthsToNextDate(6, 'nextDoseDate')}
                >
                  +6 Meses
                </button>
              </div>
            </div>
            <input
              className="form-input"
              type="date"
              value={data.nextDoseDate}
              onChange={e => onChange({ ...data, nextDoseDate: e.target.value })}
            />
          </div>
        </>
      )}

      {/* Illness */}
      {data.type === 'illness' && (
        <>
          <div className="form-group">
            <label className="form-label">Síntoma o Motivo de Consulta</label>
            <select
              className="form-select"
              value={data.illnessSubtype}
              onChange={e => onChange({ ...data, illnessSubtype: e.target.value })}
            >
              {ILLNESS_SUBTYPES.map(s => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">Observaciones y Diagnóstico</label>
            <textarea
              className="form-textarea"
              rows={3}
              value={data.illnessNotes}
              onChange={e => onChange({ ...data, illnessNotes: e.target.value })}
              placeholder="Detalles sobre apetito, energía, recomendaciones del vet..."
            />
          </div>
        </>
      )}

      {/* Treatment */}
      {data.type === 'treatment' && (
        <>
          <div className="form-group">
            <label className="form-label">Nombre del Procedimiento / Tratamiento</label>
            <input
              className="form-input"
              value={data.treatmentName}
              onChange={e => onChange({ ...data, treatmentName: e.target.value })}
              placeholder="ej. Limpieza dental, Baño & Moños Rosas, Antibiótico"
            />
          </div>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Fecha de Inicio</label>
              <input
                className="form-input"
                type="date"
                value={data.treatmentStart}
                onChange={e => onChange({ ...data, treatmentStart: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Fecha de Finalización</label>
              <input
                className="form-input"
                type="date"
                value={data.treatmentEnd}
                onChange={e => onChange({ ...data, treatmentEnd: e.target.value })}
              />
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Instrucciones & Medicamentos</label>
            <textarea
              className="form-textarea"
              rows={3}
              value={data.treatmentNotes}
              onChange={e => onChange({ ...data, treatmentNotes: e.target.value })}
              placeholder="Dosis, horarios, cuidados pos-tratamiento..."
            />
          </div>
        </>
      )}
    </div>
  );
}

// ================================================================
// Main PetsTracker Modern Component
// ================================================================
export default function PetsTracker() {
  // Load pets or seed with Paris & Perla
  const [pets, setPets] = useState(() => {
    const saved = load(LS_PETS, null);
    if (!saved || saved.length === 0) {
      save(LS_PETS, DEFAULT_PETS);
      return DEFAULT_PETS;
    }
    // Auto-migrate Luna to Perla if present in storage
    const updated = saved.map(p => {
      if (p.name === 'Luna' || p.id === 'pet_luna') {
        return { ...p, id: 'pet_perla', name: 'Perla' };
      }
      return p;
    });
    return updated;
  });

  // Load events or seed with default sample events
  const [events, setEvents] = useState(() => {
    const saved = load(LS_EVENTS, null);
    if (!saved || saved.length === 0) {
      save(LS_EVENTS, DEFAULT_EVENTS);
      return DEFAULT_EVENTS;
    }
    // Auto-migrate events associated with Luna to Perla
    const updated = saved.map(e => {
      if (e.petId === 'pet_luna') {
        return { ...e, petId: 'pet_perla' };
      }
      return e;
    });
    return updated;
  });

  const [activePetId, setActivePetId] = useState(() => pets[0]?.id || null);
  const [activeTab, setActiveTab] = useState('timeline'); // 'timeline' | 'calendar'
  const [filterType, setFilterType] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Dialog states
  const [petDialogOpen, setPetDialogOpen] = useState(false);
  const [petDialogData, setPetDialogData] = useState(null);
  const [eventDialogOpen, setEventDialogOpen] = useState(false);
  const [eventDialogData, setEventDialogData] = useState(null);
  const [dayDialog, setDayDialog] = useState({ open: false, date: '', events: [] });
  const [deleteConfirm, setDeleteConfirm] = useState({ open: false, petId: null });

  useEffect(() => save(LS_PETS, pets), [pets]);
  useEffect(() => save(LS_EVENTS, events), [events]);

  const activePet = pets.find(p => p.id === activePetId) || pets[0];
  const petEvents = events.filter(e => e.petId === activePet?.id);
  const calEvents = petEvents.map(e => ({ date: e.date, type: e.type }));

  // Upcoming doses and vaccine reminders
  const alerts = [];
  const todayDate = new Date();
  pets.forEach(pet => {
    events
      .filter(e => e.petId === pet.id)
      .forEach(ev => {
        const targetDate = ev.type === 'vaccine' ? ev.nextVaccineDate : (ev.type === 'tick' || ev.type === 'dewormer') ? ev.nextDoseDate : null;
        if (!targetDate) return;
        const diff = Math.ceil((new Date(targetDate) - todayDate) / 86400000);
        const maxAlertDays = ev.type === 'vaccine' ? 45 : 20; // 45 days early warning for annual vaccines
        if (diff <= maxAlertDays) {
          alerts.push({ pet, ev, diff, targetDate });
        }
      });
  });

  // Pet CRUD
  const openNewPet = () => { setPetDialogData(emptyPet()); setPetDialogOpen(true); };
  const openEditPet = (pet) => { setPetDialogData({ ...pet }); setPetDialogOpen(true); };
  const closePetDialog = () => { setPetDialogOpen(false); setPetDialogData(null); };

  const savePet = () => {
    const d = petDialogData;
    if (!d?.name?.trim()) return;
    setPets(prev => {
      const idx = prev.findIndex(p => p.id === d.id);
      if (idx >= 0) { const n = [...prev]; n[idx] = d; return n; }
      return [...prev, d];
    });
    setActivePetId(d.id);
    closePetDialog();
  };

  const deletePet = (id) => {
    setPets(prev => prev.filter(p => p.id !== id));
    setEvents(prev => prev.filter(e => e.petId !== id));
    if (activePetId === id) {
      const remaining = pets.filter(p => p.id !== id);
      setActivePetId(remaining[0]?.id || null);
    }
    setDeleteConfirm({ open: false, petId: null });
  };

  // Event CRUD
  const openNewEvent = (type = 'vaccine') => {
    setEventDialogData(emptyEvent(type, activePet?.id));
    setEventDialogOpen(true);
  };
  const closeEventDialog = () => { setEventDialogOpen(false); setEventDialogData(null); };

  const saveEvent = () => {
    const d = eventDialogData;
    if (!d?.date) return;
    setEvents(prev => {
      const idx = prev.findIndex(e => e.id === d.id);
      if (idx >= 0) { const n = [...prev]; n[idx] = d; return n; }
      return [...prev, d];
    });
    closeEventDialog();
  };

  const deleteEvent = (id) => setEvents(prev => prev.filter(e => e.id !== id));

  // Filtered Events
  const filteredEvents = petEvents.filter(ev => {
    if (filterType !== 'all' && ev.type !== filterType) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchLabel = eventLabel(ev).toLowerCase();
      const matchNotes = (ev.illnessNotes || ev.treatmentNotes || '').toLowerCase();
      if (!matchLabel.includes(q) && !matchNotes.includes(q)) return false;
    }
    return true;
  }).sort((a, b) => b.date.localeCompare(a.date));

  return (
    <div>
      {/* ── Dose & Vaccine Alerts Banner ── */}
      {alerts.length > 0 && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem', marginBottom: '1.5rem' }}>
          {alerts.map(({ pet, ev, diff, targetDate }) => (
            <div
              key={ev.id}
              style={{
                background: diff <= 0 ? 'var(--danger-bg)' : diff <= 7 ? 'var(--warning-bg)' : 'var(--info-bg)',
                border: `1px solid ${diff <= 0 ? 'var(--danger-border)' : diff <= 7 ? 'var(--warning-border)' : 'var(--info-border)'}`,
                borderRadius: 'var(--radius-lg)',
                padding: '0.85rem 1.25rem',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '1rem',
                boxShadow: 'var(--shadow-xs)'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
                <span style={{ fontSize: '1.4rem' }}>{ev.type === 'vaccine' ? '💉' : ev.type === 'tick' ? '🐛' : '💊'}</span>
                <div>
                  <div style={{ fontWeight: 800, fontSize: '0.92rem' }}>
                    {pet.name} — {ev.type === 'vaccine' ? `Refuerzo de Vacuna (${ev.vaccineName || 'Anual'})` : `Próxima dosis de ${EVENT_TYPES[ev.type].label}`}
                  </div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                    {ev.product ? `${ev.product} · ` : ''}Fecha límite programada: {formatDate(targetDate)}
                  </div>
                </div>
              </div>
              <span className={`badge ${diff <= 0 ? 'badge-danger' : diff <= 7 ? 'badge-warning' : 'badge-info'}`}>
                {diff <= 0 ? '¡Vencida!' : diff === 0 ? '¡Hoy!' : `En ${diff} días`}
              </span>
            </div>
          ))}
        </div>
      )}

      {/* ── Dashboard Hero & Quick Stats ── */}
      <div className="dashboard-hero">
        <div className="dashboard-greeting">
          <div className="hero-badge" style={{ marginBottom: '0.4rem', fontSize: '0.75rem', padding: '0.25rem 0.75rem' }}>
            <Sparkles size={12} /> Dashboard de Cuidados
          </div>
          <h1>¡Hola! Cuidando con amor a tus panas 🐾</h1>
          <p className="text-muted" style={{ fontSize: '0.9rem' }}>
            Gestiona la salud, vacunas, nutrición y calendario de tus mascotas en un solo lugar.
          </p>
        </div>

        <div className="dashboard-stats">
          <div className="stat-chip">
            <div className="stat-chip-icon" style={{ background: 'var(--pets-glow)', color: 'var(--pets-600)' }}>
              🐶
            </div>
            <div>
              <div className="stat-chip-val">{pets.length}</div>
              <div className="stat-chip-label">Panas</div>
            </div>
          </div>

          <div className="stat-chip">
            <div className="stat-chip-icon" style={{ background: 'var(--info-bg)', color: 'var(--info)' }}>
              📅
            </div>
            <div>
              <div className="stat-chip-val">{events.length}</div>
              <div className="stat-chip-label">Eventos</div>
            </div>
          </div>

          <div className="stat-chip">
            <div className="stat-chip-icon" style={{ background: 'var(--success-bg)', color: 'var(--success)' }}>
              💚
            </div>
            <div>
              <div className="stat-chip-val" style={{ color: 'var(--success)' }}>Al día</div>
              <div className="stat-chip-label">Vacunas & Salud</div>
            </div>
          </div>
        </div>
      </div>

      {/* ── Pet Switcher Carousel ── */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.85rem' }}>
        <h2 style={{ fontSize: '1.15rem', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <span>Tus Mascotas</span>
          <span className="badge badge-amber" style={{ fontSize: '0.75rem' }}>{pets.length}</span>
        </h2>
        <button className="btn btn-primary-pets btn-sm" onClick={openNewPet} id="btn-add-pet">
          <PlusCircle size={15} /> Añadir Pana
        </button>
      </div>

      <div className="pets-carousel">
        {pets.map(pet => {
          const sp = getSpecies(pet.species);
          const evCount = events.filter(e => e.petId === pet.id).length;
          const isSelected = activePet?.id === pet.id;

          return (
            <div
              key={pet.id}
              className={`pet-pill-card ${isSelected ? 'active' : ''}`}
              onClick={() => setActivePetId(pet.id)}
            >
              <div className="pet-avatar-wrapper">
                {pet.photoUrl ? (
                  <img
                    src={pet.photoUrl}
                    alt={pet.name}
                    className="pet-avatar-img"
                    onError={(e) => { e.target.style.display = 'none'; }}
                  />
                ) : (
                  <span style={{ fontSize: '1.4rem' }}>{sp.emoji}</span>
                )}
              </div>
              <div>
                <div style={{ fontWeight: 800, fontSize: '1rem', color: isSelected ? 'var(--pets-600)' : 'var(--text-primary)' }}>
                  {pet.name}
                </div>
                <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                  {sp.label} {pet.breed ? `· ${pet.breed.split('/')[0].trim()}` : ''}
                </div>
                <div style={{ fontSize: '0.7rem', color: 'var(--pets-500)', fontWeight: 700 }}>
                  {evCount} evento{evCount !== 1 ? 's' : ''}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* ── Active Pet Detailed Card ── */}
      {activePet && (
        <div className="pet-detail-card">
          <div style={{ position: 'relative' }}>
            <img
              src={activePet.photoUrl || '/mascotas-panas.jpg'}
              alt={activePet.name}
              className="pet-detail-photo"
              onError={(e) => {
                e.target.src = 'https://images.unsplash.com/photo-1583511655857-d19b40a7a54e?w=400';
              }}
            />
            <div style={{
              position: 'absolute', bottom: -6, right: -6,
              background: 'white', borderRadius: '50%', padding: '0.2rem',
              boxShadow: 'var(--shadow-sm)', fontSize: '1.1rem'
            }}>
              {getSpecies(activePet.species).emoji}
            </div>
          </div>

          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap', marginBottom: '0.35rem' }}>
              <h2 style={{ fontSize: '1.65rem', fontWeight: 900 }}>{activePet.name}</h2>
              <span className="badge badge-pink" style={{ fontSize: '0.78rem' }}>
                🎀 {getSpecies(activePet.species).label}
              </span>
              {activePet.birthdate && (
                <span className="badge badge-amber" style={{ fontSize: '0.78rem', display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}>
                  <Cake size={12} /> {calcAge(activePet.birthdate)}
                </span>
              )}
            </div>

            <div style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', marginBottom: '0.6rem' }}>
              <strong>Raza:</strong> {activePet.breed || 'Mestizo / Sin especificar'}
              {activePet.birthdate && ` · Cumpleaños: ${formatDate(activePet.birthdate)}`}
            </div>

            {activePet.notes && (
              <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontStyle: 'italic' }}>
                “{activePet.notes}”
              </p>
            )}
          </div>

          <div className="pet-detail-actions" style={{ display: 'flex', gap: '0.5rem', alignSelf: 'flex-start' }}>
            <button
              className="btn btn-ghost btn-sm"
              onClick={() => openEditPet(activePet)}
              title="Editar ficha"
            >
              <Edit2 size={14} /> Editar
            </button>
            <button
              className="btn btn-danger btn-sm"
              onClick={() => setDeleteConfirm({ open: true, petId: activePet.id })}
              title="Eliminar"
            >
              <Trash2 size={14} />
            </button>
          </div>
        </div>
      )}

      {/* ── Quick Add Event Triggers ── */}
      <div style={{ marginBottom: '2rem' }}>
        <div style={{ fontSize: '0.82rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--text-muted)', marginBottom: '0.75rem' }}>
          Registrar Rápido para {activePet?.name || 'tu Mascota'}
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: '0.75rem' }}>
          {Object.entries(EVENT_TYPES).map(([type, cfg]) => (
            <button
              key={type}
              className="card"
              style={{
                display: 'flex', alignItems: 'center', gap: '0.85rem',
                padding: '0.85rem 1rem', cursor: 'pointer', textAlign: 'left',
                border: '1px solid var(--border)'
              }}
              onClick={() => openNewEvent(type)}
            >
              <div style={{
                width: 36, height: 36, borderRadius: 'var(--radius-sm)',
                background: `${cfg.color}18`, color: cfg.color,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: '1.2rem', flexShrink: 0
              }}>
                {cfg.emoji}
              </div>
              <div>
                <div style={{ fontWeight: 700, fontSize: '0.88rem' }}>+ {cfg.label}</div>
                <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>Registrar evento</div>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* ── View Switcher & Filters ── */}
      <div className="card" style={{ marginBottom: '2.5rem' }}>
        {/* Navigation tabs inside the card */}
        <div style={{
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          borderBottom: '1px solid var(--border)', paddingBottom: '1rem',
          marginBottom: '1.25rem', flexWrap: 'wrap', gap: '1rem'
        }}>
          {/* Tab buttons */}
          <div style={{ display: 'inline-flex', background: 'var(--bg-surface-soft)', padding: '0.3rem', borderRadius: 'var(--radius-full)', border: '1px solid var(--border)' }}>
            <button
              type="button"
              onClick={() => setActiveTab('timeline')}
              style={{
                padding: '0.4rem 1rem', borderRadius: 'var(--radius-full)', border: 'none',
                background: activeTab === 'timeline' ? 'var(--bg-card)' : 'transparent',
                fontWeight: activeTab === 'timeline' ? 700 : 500,
                boxShadow: activeTab === 'timeline' ? 'var(--shadow-xs)' : 'none',
                cursor: 'pointer', fontSize: '0.85rem',
                color: activeTab === 'timeline' ? 'var(--text-primary)' : 'var(--text-muted)'
              }}
            >
              📋 Cronograma ({filteredEvents.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('calendar')}
              style={{
                padding: '0.4rem 1rem', borderRadius: 'var(--radius-full)', border: 'none',
                background: activeTab === 'calendar' ? 'var(--bg-card)' : 'transparent',
                fontWeight: activeTab === 'calendar' ? 700 : 500,
                boxShadow: activeTab === 'calendar' ? 'var(--shadow-xs)' : 'none',
                cursor: 'pointer', fontSize: '0.85rem',
                color: activeTab === 'calendar' ? 'var(--text-primary)' : 'var(--text-muted)'
              }}
            >
              📅 Calendario Mensual
            </button>
          </div>

          {/* Search bar */}
          <div className="input-icon-wrap" style={{ width: '100%', maxWidth: 280 }}>
            <Search size={16} className="input-icon" />
            <input
              className="form-input input-with-icon"
              style={{ padding: '0.45rem 1rem 0.45rem 2.25rem', fontSize: '0.85rem' }}
              placeholder="Buscar vacuna, producto o síntoma..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
            />
          </div>
        </div>

        {/* Category Pills */}
        <div className="filter-tabs">
          <button
            type="button"
            className={`filter-tab ${filterType === 'all' ? 'active' : ''}`}
            onClick={() => setFilterType('all')}
          >
            Todos ({petEvents.length})
          </button>
          {Object.entries(EVENT_TYPES).map(([type, cfg]) => {
            const count = petEvents.filter(e => e.type === type).length;
            return (
              <button
                key={type}
                type="button"
                className={`filter-tab ${filterType === type ? 'active' : ''}`}
                onClick={() => setFilterType(type)}
              >
                <span>{cfg.emoji}</span> {cfg.label} ({count})
              </button>
            );
          })}
        </div>

        {/* Tab 1: Timeline / List view */}
        {activeTab === 'timeline' && (
          <div>
            {filteredEvents.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '3.5rem 1.5rem', color: 'var(--text-muted)' }}>
                <div style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>🐾</div>
                <div style={{ fontWeight: 700, fontSize: '1.1rem', color: 'var(--text-primary)', marginBottom: '0.25rem' }}>
                  No se encontraron eventos
                </div>
                <p style={{ fontSize: '0.88rem', marginBottom: '1.25rem' }}>
                  {searchQuery || filterType !== 'all'
                    ? 'Prueba modificando tus filtros o búsqueda.'
                    : `Aún no has registrado eventos para ${activePet?.name}. ¡Usa los botones superiores para registrar vacunas, antipulgas o comida!`}
                </p>
                <button className="btn btn-primary-pets btn-sm" onClick={() => openNewEvent('vaccine')}>
                  + Registrar Primer Evento
                </button>
              </div>
            ) : (
              <div className="events-grid">
                {filteredEvents.map(ev => {
                  const cfg = EVENT_TYPES[ev.type] || EVENT_TYPES.vaccine;
                  const relBadge = getRelativeTimeBadge(ev.date);

                  return (
                    <div key={ev.id} className="event-card">
                      <div
                        className="event-icon-badge"
                        style={{ background: `${cfg.color}16`, color: cfg.color }}
                      >
                        {cfg.emoji}
                      </div>

                      <div className="event-info">
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '0.2rem' }}>
                          <span className="event-title">{cfg.label}</span>
                          <span className="badge" style={{ background: `${cfg.color}15`, color: cfg.color, fontSize: '0.72rem' }}>
                            {formatDate(ev.date)}
                          </span>
                          {relBadge && (
                            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                              ({relBadge})
                            </span>
                          )}
                        </div>

                        <div className="event-subtitle">
                          {eventLabel(ev)}
                        </div>
                      </div>

                      <button
                        className="btn-icon"
                        style={{ color: 'var(--danger)', opacity: 0.7 }}
                        onClick={() => deleteEvent(ev.id)}
                        aria-label="Eliminar evento"
                        title="Eliminar evento"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* Tab 2: Custom Calendar View */}
        {activeTab === 'calendar' && (
          <div>
            <CustomCalendar
              events={calEvents}
              _accent="pets"
              onDayClick={(date, evs) => setDayDialog({ open: true, date, events: evs })}
            />

            <div style={{ marginTop: '1.25rem', display: 'flex', gap: '1.25rem', flexWrap: 'wrap', justifyContent: 'center' }}>
              {Object.entries(EVENT_TYPES).map(([k, v]) => (
                <div key={k} style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                  <div className={`day-dot ${v.dotClass}`} style={{ width: 8, height: 8 }} />
                  <span>{v.label}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* ── Dialogs ── */}

      {/* Pet Dialog */}
      <Dialog
        open={petDialogOpen}
        onClose={closePetDialog}
        title={pets.some(p => p.id === petDialogData?.id) ? 'Editar Ficha del Pana' : 'Registrar Nuevo Pana 🐾'}
        accent="pets"
        footer={
          <>
            <button className="btn btn-ghost" onClick={closePetDialog}>Cancelar</button>
            <button className="btn btn-primary-pets" onClick={savePet} id="btn-save-pet">Guardar Pana</button>
          </>
        }
      >
        <PetForm data={petDialogData} onChange={setPetDialogData} />
      </Dialog>

      {/* Event Dialog */}
      <Dialog
        open={eventDialogOpen}
        onClose={closeEventDialog}
        title={`Registrar ${EVENT_TYPES[eventDialogData?.type]?.label || 'Evento'} — ${activePet?.name || 'Pana'}`}
        accent="pets"
        footer={
          <>
            <button className="btn btn-ghost" onClick={closeEventDialog}>Cancelar</button>
            <button className="btn btn-primary-pets" onClick={saveEvent} id="btn-save-event">Guardar Evento</button>
          </>
        }
      >
        <EventForm data={eventDialogData} onChange={setEventDialogData} />
      </Dialog>

      {/* Day Events Dialog */}
      <Dialog
        open={dayDialog.open}
        onClose={() => setDayDialog({ open: false, date: '', events: [] })}
        title={`Eventos del ${formatDate(dayDialog.date)}`}
        accent="pets"
        footer={
          <button
            className="btn btn-primary-pets btn-sm"
            onClick={() => {
              const d = dayDialog.date;
              setDayDialog({ open: false, date: '', events: [] });
              const newEv = emptyEvent('vaccine', activePet?.id);
              newEv.date = d;
              setEventDialogData(newEv);
              setEventDialogOpen(true);
            }}
          >
            + Añadir evento este día
          </button>
        }
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          {dayDialog.events.map((ev, i) => {
            const fullEv = events.find(e => e.type === ev.type && e.date === dayDialog.date && e.petId === activePet?.id);
            const cfg = EVENT_TYPES[ev.type] || EVENT_TYPES.vaccine;

            return (
              <div key={i} className="event-card" style={{ padding: '0.85rem 1rem' }}>
                <div className="event-icon-badge" style={{ width: 38, height: 38, background: `${cfg.color}16`, color: cfg.color }}>
                  {cfg.emoji}
                </div>
                <div className="event-info">
                  <div className="event-title">{cfg.label}</div>
                  {fullEv && <div className="event-subtitle">{eventLabel(fullEv)}</div>}
                </div>
              </div>
            );
          })}
        </div>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog
        open={deleteConfirm.open}
        onClose={() => setDeleteConfirm({ open: false, petId: null })}
        title="Eliminar Mascota"
        accent="pets"
        footer={
          <>
            <button className="btn btn-ghost" onClick={() => setDeleteConfirm({ open: false, petId: null })}>
              Cancelar
            </button>
            <button
              className="btn btn-danger"
              onClick={() => deletePet(deleteConfirm.petId)}
              id="btn-confirm-delete-pet"
            >
              Sí, eliminar
            </button>
          </>
        }
      >
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem' }}>
          ¿Estás seguro de que deseas eliminar este pana y todo su historial de vacunas, comidas y tratamientos? Esta acción no se puede deshacer.
        </p>
      </Dialog>
    </div>
  );
}
