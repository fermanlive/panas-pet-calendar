import { useState, useEffect } from 'react';
import {
  PlusCircle, Edit2, Trash2,
  Pill, Bug,
  Apple, Thermometer, Syringe, X, PawPrint
} from 'lucide-react';
import Dialog from './Dialog';
import CustomCalendar from './CustomCalendar';
import { useAuth } from '../contexts/AuthContext';
import { apiFetch, getAuthToken } from '../lib/api';

// ── localStorage helpers (offline PWA cache) ──────────────────
const petsKey = (userId) => `petcar_pets_${userId || 'anon'}`;
const eventsKey = (userId) => `petcar_pet_events_${userId || 'anon'}`;
const load = (key, def) => { try { return JSON.parse(localStorage.getItem(key)) ?? def; } catch { return def; } };
const save = (key, val) => { try { localStorage.setItem(key, JSON.stringify(val)); } catch { /* ignore */ } };
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2);
const today = () => new Date().toISOString().slice(0, 10);

function mapBackendPet(row) {
  return {
    id: row.id,
    name: row.name || '',
    species: row.species || 'dog',
    breed: row.breed || '',
    birthdate: row.birthdate ? String(row.birthdate).slice(0, 10) : '',
    color: row.color || '#f59e0b',
    notes: row.notes || '',
  };
}

function mapBackendEvent(row, fallbackPetId) {
  const p = row.payload || {};
  const dateStr = row.event_date ? String(row.event_date).slice(0, 10) : today();
  return {
    id: row.id,
    petId: row.pet_id || fallbackPetId || '',
    type: row.type || 'food',
    date: dateStr,
    foodBrand: p.foodBrand ?? p.brand ?? '',
    foodType: p.foodType ?? p.food_type ?? 'Croquetas',
    foodWeight: p.foodWeight ?? (p.weight_kg ? `${p.weight_kg}kg` : ''),
    foodPrice: p.foodPrice ?? p.price_cop ?? '',
    product: p.product ?? p.product_name ?? p.vaccine_name ?? '',
    nextDoseDate: p.nextDoseDate ?? p.next_dose_date ?? p.next_booster_date ?? '',
    illnessSubtype: p.illnessSubtype ?? 'Otro',
    illnessNotes: p.illnessNotes ?? row.notes ?? '',
    treatmentName: p.treatmentName ?? p.treatment_name ?? p.vaccine_name ?? '',
    treatmentStart: p.treatmentStart ?? p.start_date ?? dateStr,
    treatmentEnd: p.treatmentEnd ?? p.end_date ?? '',
    treatmentNotes: p.treatmentNotes ?? p.instructions ?? row.notes ?? '',
  };
}

function toBackendEventPayload(ev) {
  return {
    pet_id: ev.petId,
    type: ev.type,
    event_date: ev.date,
    notes: ev.illnessNotes || ev.treatmentNotes || undefined,
    payload: {
      foodBrand: ev.foodBrand,
      brand: ev.foodBrand,
      foodType: ev.foodType,
      food_type: ev.foodType,
      foodWeight: ev.foodWeight,
      foodPrice: ev.foodPrice,
      product: ev.product,
      product_name: ev.product,
      vaccine_name: ev.type === 'vaccine' ? ev.product || ev.treatmentName : undefined,
      nextDoseDate: ev.nextDoseDate,
      next_dose_date: ev.nextDoseDate || undefined,
      next_booster_date: ev.type === 'vaccine' ? ev.nextDoseDate || undefined : undefined,
      illnessSubtype: ev.illnessSubtype,
      illnessNotes: ev.illnessNotes,
      treatmentName: ev.treatmentName,
      treatment_name: ev.treatmentName,
      treatmentStart: ev.treatmentStart,
      start_date: ev.treatmentStart,
      treatmentEnd: ev.treatmentEnd,
      end_date: ev.treatmentEnd,
      treatmentNotes: ev.treatmentNotes,
      instructions: ev.treatmentNotes,
    },
  };
}

// ── Constants ─────────────────────────────────────────────────
const SPECIES = [
  { value: 'dog', label: 'Perro', emoji: '🐶' },
  { value: 'cat', label: 'Gato', emoji: '🐱' },
  { value: 'rabbit', label: 'Conejo', emoji: '🐰' },
  { value: 'bird', label: 'Pájaro', emoji: '🐦' },
  { value: 'other', label: 'Otro', emoji: '🐾' },
];

const PET_COLORS = [
  '#f59e0b', '#f97316', '#ef4444', '#e11d48', '#0ea5e9',
  '#22c55e', '#10b981', '#3b82f6', '#64748b', '#78716c',
];

const EVENT_TYPES = {
  food: { label: 'Comida', dotClass: 'dot-food', iconClass: 'event-icon-food', icon: <Apple size={14} /> },
  vaccine: { label: 'Vacuna', dotClass: 'dot-treatment', iconClass: 'event-icon-treatment', icon: <Syringe size={14} /> },
  tick: { label: 'Anti-garrapatas', dotClass: 'dot-tick', iconClass: 'event-icon-tick', icon: <Bug size={14} /> },
  dewormer: { label: 'Desparasitante', dotClass: 'dot-dewormer', iconClass: 'event-icon-dewormer', icon: <Pill size={14} /> },
  illness: { label: 'Enfermedad', dotClass: 'dot-illness', iconClass: 'event-icon-illness', icon: <Thermometer size={14} /> },
  treatment: { label: 'Tratamiento', dotClass: 'dot-treatment', iconClass: 'event-icon-treatment', icon: <Syringe size={14} /> },
};

const ILLNESS_SUBTYPES = ['Diarrea', 'Vómito', 'Fiebre', 'Letargo', 'Inapetencia', 'Otro'];
const FOOD_TYPES = ['Croquetas', 'Comida húmeda', 'BARF/Natural', 'Snacks', 'Otro'];

// ── Empty factories ───────────────────────────────────────────
const emptyPet = () => ({
  id: null, name: '', species: 'dog', breed: '',
  birthdate: '', color: PET_COLORS[0], notes: '',
});

const emptyEvent = (type = 'food', petId = '') => ({
  id: null, petId, type, date: today(),
  foodBrand: '', foodType: 'Croquetas', foodWeight: '', foodPrice: '',
  product: '', nextDoseDate: '',
  illnessSubtype: 'Diarrea', illnessNotes: '',
  treatmentName: '', treatmentStart: today(), treatmentEnd: '', treatmentNotes: '',
});

// ── Helpers ───────────────────────────────────────────────────
const formatDate = (str) => {
  if (!str) return '';
  const [y, m, d] = str.split('-');
  return `${d}/${m}/${y}`;
};

const getSpecies = (s) => SPECIES.find(x => x.value === s) || SPECIES[4];

// Calculate human-readable age from birthdate string 'YYYY-MM-DD'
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

// Get the next upcoming dose event (tick or dewormer) for a pet within N days
const nextDoseForPet = (petId, allEvents, withinDays = 20) => {
  const today = new Date();
  return allEvents
    .filter(e => e.petId === petId && (e.type === 'tick' || e.type === 'dewormer') && e.nextDoseDate)
    .map(e => ({ ...e, diff: Math.ceil((new Date(e.nextDoseDate) - today) / 86400000) }))
    .filter(e => e.diff <= withinDays)
    .sort((a, b) => a.diff - b.diff)[0] || null;
};

const eventLabel = (ev) => {
  switch (ev.type) {
    case 'food': return `${ev.foodBrand || 'Comida'} — ${ev.foodType}${ev.foodWeight ? ` · ${ev.foodWeight}` : ''}${ev.foodPrice ? ` · $${ev.foodPrice}` : ''}`;
    case 'vaccine': return `Vacuna${ev.product ? `: ${ev.product}` : ''}`;
    case 'tick': return `Anti-garrapatas${ev.product ? `: ${ev.product}` : ''}`;
    case 'dewormer': return `Desparasitante${ev.product ? `: ${ev.product}` : ''}`;
    case 'illness': return `${ev.illnessSubtype}${ev.illnessNotes ? ` — ${ev.illnessNotes}` : ''}`;
    case 'treatment': return `${ev.treatmentName || 'Tratamiento'}${ev.treatmentEnd ? ` (hasta ${formatDate(ev.treatmentEnd)})` : ''}`;
    default: return ev.type;
  }
};

// ================================================================
// PetForm — top-level component to avoid unmount on parent re-render
// ================================================================
function PetForm({ data, onChange }) {
  if (!data) return null;

  return (
    <>
      <div className="form-group">
        <label className="form-label">Nombre *</label>
        <input
          className="form-input"
          value={data.name}
          onChange={e => onChange({ ...data, name: e.target.value })}
          placeholder="ej. Max"
          autoFocus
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
            placeholder="ej. Labrador"
          />
        </div>
      </div>
      <div className="form-group">
        <label className="form-label">Fecha de nacimiento</label>
        <input
          className="form-input"
          type="date"
          value={data.birthdate}
          onChange={e => onChange({ ...data, birthdate: e.target.value })}
        />
      </div>
      <div className="form-group">
        <label className="form-label">Color de acento</label>
        <div className="color-chips">
          {PET_COLORS.map(c => (
            <button
              key={c}
              type="button"
              className={`color-chip ${data.color === c ? 'selected' : ''}`}
              style={{ background: c }}
              onClick={() => onChange({ ...data, color: c })}
              aria-label={`Color ${c}`}
            />
          ))}
        </div>
      </div>
      <div className="form-group">
        <label className="form-label">Notas</label>
        <textarea
          className="form-textarea"
          value={data.notes}
          onChange={e => onChange({ ...data, notes: e.target.value })}
          placeholder="Notas adicionales..."
        />
      </div>
    </>
  );
}

// ================================================================
// EventForm — top-level component to avoid unmount on parent re-render
// ================================================================
function EventForm({ data, onChange }) {
  if (!data) return null;

  return (
    <>
      <div className="form-row">
        <div className="form-group">
          <label className="form-label">Tipo de evento</label>
          <select
            className="form-select"
            value={data.type}
            onChange={e => onChange({ ...data, type: e.target.value })}
          >
            {Object.entries(EVENT_TYPES).map(([k, v]) => (
              <option key={k} value={k}>{v.label}</option>
            ))}
          </select>
        </div>
        <div className="form-group">
          <label className="form-label">Fecha *</label>
          <input
            className="form-input"
            type="date"
            value={data.date}
            onChange={e => onChange({ ...data, date: e.target.value })}
          />
        </div>
      </div>

      {data.type === 'food' && (
        <>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Marca</label>
              <input
                className="form-input"
                value={data.foodBrand}
                onChange={e => onChange({ ...data, foodBrand: e.target.value })}
                placeholder="ej. Royal Canin"
              />
            </div>
            <div className="form-group">
              <label className="form-label">Tipo</label>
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
              <label className="form-label">Peso comprado</label>
              <input
                className="form-input"
                value={data.foodWeight}
                onChange={e => onChange({ ...data, foodWeight: e.target.value })}
                placeholder="ej. 3kg, 15lb"
              />
            </div>
            <div className="form-group">
              <label className="form-label">Costo (opcional)</label>
              <input
                className="form-input"
                type="number"
                value={data.foodPrice}
                onChange={e => onChange({ ...data, foodPrice: e.target.value })}
                placeholder="ej. 45000"
                min="0"
                step="0.01"
              />
            </div>
          </div>
        </>
      )}

      {(data.type === 'tick' || data.type === 'dewormer' || data.type === 'vaccine') && (
        <div className="form-row">
          <div className="form-group">
            <label className="form-label">Producto</label>
            <input
              className="form-input"
              value={data.product}
              onChange={e => onChange({ ...data, product: e.target.value })}
              placeholder="ej. Frontline, Bravecto"
            />
          </div>
          <div className="form-group">
            <label className="form-label">Próxima dosis</label>
            <input
              className="form-input"
              type="date"
              value={data.nextDoseDate}
              onChange={e => onChange({ ...data, nextDoseDate: e.target.value })}
            />
          </div>
        </div>
      )}

      {data.type === 'illness' && (
        <>
          <div className="form-group">
            <label className="form-label">Síntoma principal</label>
            <select
              className="form-select"
              value={data.illnessSubtype}
              onChange={e => onChange({ ...data, illnessSubtype: e.target.value })}
            >
              {ILLNESS_SUBTYPES.map(s => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">Descripción / Notas</label>
            <textarea
              className="form-textarea"
              value={data.illnessNotes}
              onChange={e => onChange({ ...data, illnessNotes: e.target.value })}
              placeholder="Detalles del episodio..."
            />
          </div>
        </>
      )}

      {data.type === 'treatment' && (
        <>
          <div className="form-group">
            <label className="form-label">Nombre del tratamiento</label>
            <input
              className="form-input"
              value={data.treatmentName}
              onChange={e => onChange({ ...data, treatmentName: e.target.value })}
              placeholder="ej. Antibiótico, Fisioterapia"
            />
          </div>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Inicio</label>
              <input
                className="form-input"
                type="date"
                value={data.treatmentStart}
                onChange={e => onChange({ ...data, treatmentStart: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Fin estimado</label>
              <input
                className="form-input"
                type="date"
                value={data.treatmentEnd}
                onChange={e => onChange({ ...data, treatmentEnd: e.target.value })}
              />
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Notas del tratamiento</label>
            <textarea
              className="form-textarea"
              value={data.treatmentNotes}
              onChange={e => onChange({ ...data, treatmentNotes: e.target.value })}
              placeholder="Medicamentos, dosis, indicaciones..."
            />
          </div>
        </>
      )}
    </>
  );
}

// ================================================================
// Main PetsTracker component
// ================================================================
export default function PetsTracker() {
  const { user } = useAuth();
  const lsPetsKey = petsKey(user?.id);
  const lsEventsKey = eventsKey(user?.id);

  const [pets, setPets] = useState(() => load(lsPetsKey, []));
  const [events, setEvents] = useState(() => load(lsEventsKey, []));

  const [activePetId, setActivePetId] = useState(null);
  const [activeTab, setActiveTab] = useState('overview');

  const [petDialogOpen, setPetDialogOpen] = useState(false);
  const [petDialogData, setPetDialogData] = useState(null);
  const [eventDialogOpen, setEventDialogOpen] = useState(false);
  const [eventDialogData, setEventDialogData] = useState(null);
  const [dayDialog, setDayDialog] = useState({ open: false, date: '', events: [] });
  const [deleteConfirm, setDeleteConfirm] = useState({ open: false, petId: null });
  const [histFilter, setHistFilter] = useState({ month: '', type: 'all' });
  const [syncError, setSyncError] = useState('');

  useEffect(() => save(lsPetsKey, pets), [lsPetsKey, pets]);
  useEffect(() => save(lsEventsKey, events), [lsEventsKey, events]);

  // Hydrate pets & events from Cloud Run API when authenticated and online
  useEffect(() => {
    const token = getAuthToken();
    if (!token || (typeof navigator !== 'undefined' && !navigator.onLine)) {
      return;
    }

    let cancelled = false;
    apiFetch('/api/pets')
      .then((res) => {
        if (cancelled) return;
        const rows = res?.data?.pets || [];
        const loadedPets = rows.map(mapBackendPet);
        const loadedEvents = rows.flatMap((row) =>
          (row.events || []).map((ev) => mapBackendEvent(ev, row.id))
        );
        setPets(loadedPets);
        setEvents(loadedEvents);
        setActivePetId((prev) =>
          prev && loadedPets.some((p) => p.id === prev)
            ? prev
            : loadedPets[0]?.id || null
        );
      })
      .catch((err) => {
        if (!cancelled) {
          setSyncError(err.message || 'No se pudo sincronizar con el servidor');
        }
      });

    return () => {
      cancelled = true;
    };
  }, [user?.id]);

  const activePet = pets.find(p => p.id === activePetId);
  const petEvents = events.filter(e => e.petId === activePetId);
  const calEvents = petEvents.map(e => ({ date: e.date, type: e.type }));

  // ── Pet CRUD ─────────────────────────────────────────────────
  const openNewPet = () => { setPetDialogData(emptyPet()); setPetDialogOpen(true); };
  const openEditPet = (pet) => { setPetDialogData({ ...pet }); setPetDialogOpen(true); };
  const closePetDialog = () => { setPetDialogOpen(false); setPetDialogData(null); };

  const savePet = async () => {
    const d = petDialogData;
    if (!d?.name?.trim()) return;
    setSyncError('');

    const isExisting = Boolean(d.id) && pets.some(p => p.id === d.id);
    const token = getAuthToken();
    const isOnline = typeof navigator === 'undefined' || navigator.onLine;

    if (token && isOnline) {
      try {
        const body = {
          name: d.name.trim(),
          species: d.species,
          breed: d.breed,
          birthdate: d.birthdate,
          color: d.color,
          notes: d.notes,
        };
        if (isExisting) {
          const res = await apiFetch(`/api/pets/${d.id}`, { method: 'PUT', body });
          const saved = mapBackendPet(res.data.pet);
          setPets(prev => prev.map(p => (p.id === saved.id ? saved : p)));
          setActivePetId(saved.id);
        } else {
          const res = await apiFetch('/api/pets', { method: 'POST', body });
          const saved = mapBackendPet(res.data.pet);
          setPets(prev => [...prev, saved]);
          setActivePetId(saved.id);
        }
        closePetDialog();
        return;
      } catch (err) {
        setSyncError(err.message || 'Error al guardar mascota');
        return;
      }
    }

    const fallbackPet = { ...d, id: d.id || uid() };
    setPets(prev => (isExisting ? prev.map(p => (p.id === fallbackPet.id ? fallbackPet : p)) : [...prev, fallbackPet]));
    setActivePetId(fallbackPet.id);
    closePetDialog();
  };

  const deletePet = async (id) => {
    setSyncError('');
    const token = getAuthToken();
    const isOnline = typeof navigator === 'undefined' || navigator.onLine;

    if (token && isOnline) {
      try {
        await apiFetch(`/api/pets/${id}`, { method: 'DELETE' });
      } catch (err) {
        setSyncError(err.message || 'Error al eliminar mascota');
        setDeleteConfirm({ open: false, petId: null });
        return;
      }
    }

    setPets(prev => prev.filter(p => p.id !== id));
    setEvents(prev => prev.filter(e => e.petId !== id));
    if (activePetId === id) setActivePetId(null);
    setDeleteConfirm({ open: false, petId: null });
  };

  // ── Event CRUD ───────────────────────────────────────────────
  const openNewEvent = (type = 'food') => {
    setEventDialogData(emptyEvent(type, activePetId));
    setEventDialogOpen(true);
  };
  const closeEventDialog = () => { setEventDialogOpen(false); setEventDialogData(null); };

  const saveEvent = async () => {
    const d = eventDialogData;
    if (!d?.date) return;
    setSyncError('');

    const isExisting = Boolean(d.id) && events.some(e => e.id === d.id);
    const token = getAuthToken();
    const isOnline = typeof navigator === 'undefined' || navigator.onLine;

    if (token && isOnline) {
      try {
        const body = toBackendEventPayload(d);
        if (isExisting) {
          const res = await apiFetch(`/api/events/${d.id}`, { method: 'PUT', body });
          const saved = mapBackendEvent(res.data.event, d.petId);
          setEvents(prev => prev.map(e => (e.id === saved.id ? saved : e)));
        } else {
          const res = await apiFetch('/api/events', { method: 'POST', body });
          const saved = mapBackendEvent(res.data.event, d.petId);
          setEvents(prev => [...prev, saved]);
        }
        closeEventDialog();
        return;
      } catch (err) {
        setSyncError(err.message || 'Error al guardar evento');
        return;
      }
    }

    const fallbackEv = { ...d, id: d.id || uid() };
    setEvents(prev => (isExisting ? prev.map(e => (e.id === fallbackEv.id ? fallbackEv : e)) : [...prev, fallbackEv]));
    closeEventDialog();
  };

  const deleteEvent = async (id) => {
    setSyncError('');
    const token = getAuthToken();
    const isOnline = typeof navigator === 'undefined' || navigator.onLine;

    if (token && isOnline) {
      try {
        await apiFetch(`/api/events/${id}`, { method: 'DELETE' });
      } catch (err) {
        setSyncError(err.message || 'Error al eliminar evento');
        return;
      }
    }
    setEvents(prev => prev.filter(e => e.id !== id));
  };

  // ── History ───────────────────────────────────────────────────
  const historyEvents = events.filter(e => {
    if (histFilter.type !== 'all' && e.type !== histFilter.type) return false;
    if (histFilter.month && !e.date.startsWith(histFilter.month)) return false;
    return pets.some(p => p.id === e.petId);
  }).sort((a, b) => b.date.localeCompare(a.date));

  // ── Upcoming dose alerts ──────────────────────────────────────
  const alerts = [];
  const todayDate = new Date();
  pets.forEach(pet => {
    events
      .filter(e => e.petId === pet.id && (e.type === 'tick' || e.type === 'dewormer') && e.nextDoseDate)
      .forEach(ev => {
        const diff = Math.ceil((new Date(ev.nextDoseDate) - todayDate) / 86400000);
        if (diff <= 14) alerts.push({ pet, ev, diff });
      });
  });

  // ── Render ────────────────────────────────────────────────────
  return (
    <div>
      {syncError && (
        <div className="alert-banner alert-banner-danger" style={{ justifyContent: 'space-between' }}>
          <span>{syncError}</span>
          <button type="button" className="btn-icon" onClick={() => setSyncError('')} aria-label="Cerrar error">
            <X size={14} />
          </button>
        </div>
      )}

      {/* Dose alerts */}
      {alerts.map(({ pet, ev, diff }) => (
        <div
          key={ev.id}
          className={`alert-banner ${diff <= 0 ? 'alert-banner-danger' : diff <= 7 ? 'alert-banner-warning' : 'alert-banner-info'}`}
        >
          <Bug size={18} style={{ flexShrink: 0, marginTop: 2 }} />
          <div>
            <strong>{pet.name}</strong> — Próxima dosis de{' '}
            <strong>{EVENT_TYPES[ev.type].label}</strong>
            {ev.product && ` (${ev.product})`}:{' '}
            {diff <= 0 ? '¡VENCIDA!' : diff === 0 ? '¡HOY!' : `en ${diff} día${diff !== 1 ? 's' : ''}`}
            {' '}({formatDate(ev.nextDoseDate)})
          </div>
        </div>
      ))}

      {/* Section header */}
      <div className="section-header">
        <div>
          <h1 className="section-title" style={{ color: 'var(--pets-500)', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            <PawPrint size={26} style={{ color: 'var(--pets-500)' }} /> Panas
          </h1>
          <p className="section-subtitle">Seguimiento de salud, alimentación y cuidado de tu mascota</p>
        </div>
        <button className="btn btn-primary-pets" onClick={openNewPet} id="btn-add-pet">
          <PlusCircle size={16} /> Nueva Mascota
        </button>
      </div>

      {/* Pet cards */}
      {pets.length > 0 && (
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '0.5rem',
          marginBottom: '0.875rem',
        }}>
          <span style={{
            fontSize: '0.72rem',
            fontWeight: 800,
            textTransform: 'uppercase',
            letterSpacing: '0.1em',
            color: 'var(--text-muted)',
          }}>Mis Panas</span>
          <div style={{ flex: 1, height: '1px', background: 'var(--border)' }} />
          <span style={{
            fontSize: '0.72rem',
            color: 'var(--text-muted)',
          }}>{pets.length} mascota{pets.length !== 1 ? 's' : ''}</span>
        </div>
      )}
      {pets.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">🐾</div>
          <p className="empty-state-text">Aún no tienes mascotas registradas.</p>
          <button className="btn btn-primary-pets" onClick={openNewPet}>
            <PlusCircle size={16} /> Agregar primera mascota
          </button>
        </div>
      ) : (
        <div className="pets-grid" style={{ marginBottom: '2rem' }}>
          {pets.map(pet => {
            const sp = getSpecies(pet.species);
            const evCount = events.filter(e => e.petId === pet.id).length;
            return (
              <div
                key={pet.id}
                className={`pet-card ${activePetId === pet.id ? 'active' : ''}`}
                onClick={() => setActivePetId(activePetId === pet.id ? null : pet.id)}
                id={`pet-card-${pet.id}`}
              >
                <div className="flex items-center justify-between mb-2">
                  <div
                    className="pet-avatar"
                    style={{ background: `${pet.color}20`, border: `2px solid ${pet.color}` }}
                  >
                    {sp.emoji}
                  </div>
                  <div className="flex gap-2" onClick={e => e.stopPropagation()}>
                    <button className="btn-icon" onClick={() => openEditPet(pet)} aria-label="Editar">
                      <Edit2 size={13} />
                    </button>
                    <button
                      className="btn-icon"
                      style={{ color: 'var(--danger)' }}
                      onClick={() => setDeleteConfirm({ open: true, petId: pet.id })}
                      aria-label="Eliminar"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                </div>
                <div className="pet-name">{pet.name}</div>
                <div className="pet-meta">{sp.label}{pet.breed && ` · ${pet.breed}`}</div>
                {pet.birthdate && (
                  <div className="pet-meta">
                    {formatDate(pet.birthdate)}
                    {calcAge(pet.birthdate) && (
                      <span style={{
                        marginLeft: '0.4rem',
                        background: 'hsla(38,95%,50%,0.12)',
                        color: 'var(--pets-500)',
                        padding: '0.1rem 0.45rem',
                        borderRadius: '999px',
                        fontSize: '0.72rem',
                        fontWeight: 700,
                      }}>
                        {calcAge(pet.birthdate)}
                      </span>
                    )}
                  </div>
                )}
                {(() => {
                  const dose = nextDoseForPet(pet.id, events);
                  if (!dose) return null;
                  const label = dose.type === 'tick' ? '🐛 Anti-garrapatas' : '💊 Desparasitante';
                  const isOverdue = dose.diff <= 0;
                  const isSoon = dose.diff <= 7;
                  return (
                    <div style={{
                      marginTop: '0.5rem',
                      padding: '0.35rem 0.6rem',
                      borderRadius: 'var(--radius-sm)',
                      background: isOverdue ? 'hsla(4,75%,52%,0.10)' : isSoon ? 'hsla(38,92%,48%,0.12)' : 'hsla(208,80%,50%,0.08)',
                      border: `1px solid ${isOverdue ? 'hsla(4,75%,52%,0.25)' : isSoon ? 'hsla(38,92%,48%,0.25)' : 'hsla(208,80%,50%,0.18)'}`,
                      fontSize: '0.75rem',
                      color: isOverdue ? 'var(--danger)' : isSoon ? 'var(--warning)' : 'var(--info)',
                      fontWeight: 600,
                    }}>
                      {label}{dose.product ? ` (${dose.product})` : ''}:{' '}
                      {isOverdue
                        ? `¡Vencida! (${formatDate(dose.nextDoseDate)})`
                        : dose.diff === 0
                          ? `¡Hoy! (${formatDate(dose.nextDoseDate)})`
                          : `en ${dose.diff} días — ${formatDate(dose.nextDoseDate)}`}
                    </div>
                  );
                })()}
                <div className="mt-2">
                  <span className="badge badge-pets">{evCount} evento{evCount !== 1 ? 's' : ''}</span>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Active pet detail */}
      {activePet && (
        <div className="card card-pets">
          <div className="flex items-center justify-between" style={{ marginBottom: '1.25rem', flexWrap: 'wrap', gap: '0.75rem' }}>
            <div className="flex items-center gap-2">
              <div style={{
                width: 36, height: 36, borderRadius: '50%',
                background: `${activePet.color}20`, border: `2px solid ${activePet.color}`,
                display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.1rem',
              }}>
                {getSpecies(activePet.species).emoji}
              </div>
              <div>
                <div className="font-bold">{activePet.name}</div>
                <div className="text-xs text-muted">
                  {getSpecies(activePet.species).label}{activePet.breed && ` · ${activePet.breed}`}
                </div>
              </div>
            </div>
            <div className="module-tabs">
              {['overview', 'calendar', 'history'].map(tab => (
                <button
                  key={tab}
                  className={`module-tab ${activeTab === tab ? 'active-pets' : ''}`}
                  onClick={() => setActiveTab(tab)}
                >
                  {{ overview: 'Resumen', calendar: 'Calendario', history: 'Historial' }[tab]}
                </button>
              ))}
            </div>
          </div>

          {/* Overview */}
          {activeTab === 'overview' && (
            <>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '1.5rem' }}>
                {Object.entries(EVENT_TYPES).map(([type, cfg]) => (
                  <button
                    key={type}
                    className="btn btn-ghost btn-sm"
                    onClick={() => openNewEvent(type)}
                    id={`btn-add-${type}`}
                  >
                    {cfg.icon} {cfg.label}
                  </button>
                ))}
              </div>
              <div className="font-semibold text-sm" style={{ marginBottom: '0.75rem' }}>Eventos recientes</div>
              {petEvents.length === 0 ? (
                <div className="empty-state" style={{ padding: '2rem' }}>
                  <div className="empty-state-icon">📋</div>
                  <p className="empty-state-text">Sin eventos. Agrega uno arriba.</p>
                </div>
              ) : (
                <div className="event-list">
                  {[...petEvents].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 10).map(ev => (
                    <div key={ev.id} className="event-item">
                      <div className={`event-icon ${EVENT_TYPES[ev.type]?.iconClass}`}>
                        {EVENT_TYPES[ev.type]?.icon}
                      </div>
                      <div className="event-info">
                        <div className="event-title">{EVENT_TYPES[ev.type]?.label}</div>
                        <div className="event-desc">{eventLabel(ev)}</div>
                        <div className="event-date">{formatDate(ev.date)}</div>
                      </div>
                      <button
                        className="btn-icon"
                        style={{ color: 'var(--danger)' }}
                        onClick={() => deleteEvent(ev.id)}
                        aria-label="Eliminar"
                      >
                        <X size={13} />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}

          {/* Calendar */}
          {activeTab === 'calendar' && (
            <>
              <CustomCalendar
                events={calEvents}
                accent="pets"
                onDayClick={(date, evs) => setDayDialog({ open: true, date, events: evs })}
              />
              <div style={{ marginTop: '0.875rem', display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
                {Object.entries(EVENT_TYPES).map(([k, v]) => (
                  <div key={k} className="flex items-center gap-1 text-xs text-muted">
                    <div className={`day-dot ${v.dotClass}`} style={{ width: 8, height: 8 }} />
                    {v.label}
                  </div>
                ))}
              </div>
            </>
          )}

          {/* History */}
          {activeTab === 'history' && (
            <>
              <div className="form-row" style={{ marginBottom: '1rem' }}>
                <div className="form-group">
                  <label className="form-label">Filtrar por mes</label>
                  <input
                    className="form-input"
                    type="month"
                    value={histFilter.month}
                    onChange={e => setHistFilter(f => ({ ...f, month: e.target.value }))}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Tipo</label>
                  <select
                    className="form-select"
                    value={histFilter.type}
                    onChange={e => setHistFilter(f => ({ ...f, type: e.target.value }))}
                  >
                    <option value="all">Todos</option>
                    {Object.entries(EVENT_TYPES).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
                  </select>
                </div>
              </div>
              {(() => {
                const filtered = petEvents
                  .filter(ev => {
                    if (histFilter.type !== 'all' && ev.type !== histFilter.type) return false;
                    if (histFilter.month && !ev.date.startsWith(histFilter.month)) return false;
                    return true;
                  })
                  .sort((a, b) => b.date.localeCompare(a.date));
                return filtered.length === 0 ? (
                  <div className="empty-state" style={{ padding: '2rem' }}>
                    <p className="empty-state-text">No hay eventos con ese filtro.</p>
                  </div>
                ) : (
                  <div className="event-list">
                    {filtered.map(ev => (
                      <div key={ev.id} className="event-item">
                        <div className={`event-icon ${EVENT_TYPES[ev.type]?.iconClass}`}>
                          {EVENT_TYPES[ev.type]?.icon}
                        </div>
                        <div className="event-info">
                          <div className="event-title">{EVENT_TYPES[ev.type]?.label}</div>
                          <div className="event-desc">{eventLabel(ev)}</div>
                          <div className="event-date">{formatDate(ev.date)}</div>
                        </div>
                        <button
                          className="btn-icon"
                          style={{ color: 'var(--danger)' }}
                          onClick={() => deleteEvent(ev.id)}
                          aria-label="Eliminar"
                        >
                          <X size={13} />
                        </button>
                      </div>
                    ))}
                  </div>
                );
              })()}
            </>
          )}
        </div>
      )}

      {/* Global history (no pet selected) */}
      {!activePet && pets.length > 0 && (
        <div className="card" style={{ marginTop: '1.5rem' }}>
          <div className="section-header" style={{ marginBottom: '1rem' }}>
            <span className="font-bold">Historial Global</span>
            <div className="flex gap-2">
              <input
                className="form-input"
                type="month"
                value={histFilter.month}
                style={{ width: 'auto' }}
                onChange={e => setHistFilter(f => ({ ...f, month: e.target.value }))}
              />
              <select
                className="form-select"
                value={histFilter.type}
                style={{ width: 'auto' }}
                onChange={e => setHistFilter(f => ({ ...f, type: e.target.value }))}
              >
                <option value="all">Todos los tipos</option>
                {Object.entries(EVENT_TYPES).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
              </select>
            </div>
          </div>
          <div className="event-list">
            {historyEvents.slice(0, 30).map(ev => {
              const pet = pets.find(p => p.id === ev.petId);
              return (
                <div key={ev.id} className="event-item">
                  <div className={`event-icon ${EVENT_TYPES[ev.type]?.iconClass}`}>
                    {EVENT_TYPES[ev.type]?.icon}
                  </div>
                  <div className="event-info">
                    <div className="event-title">
                      <span style={{ color: pet?.color || 'var(--pets-500)' }}>{pet?.name}</span>
                      {' — '}{EVENT_TYPES[ev.type]?.label}
                    </div>
                    <div className="event-desc">{eventLabel(ev)}</div>
                    <div className="event-date">{formatDate(ev.date)}</div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ── Dialogs ── */}

      <Dialog
        open={petDialogOpen}
        onClose={closePetDialog}
        title={pets.some(p => p.id === petDialogData?.id) ? 'Editar Mascota' : 'Nueva Mascota'}
        accent="pets"
        footer={
          <>
            <button className="btn btn-ghost" onClick={closePetDialog}>Cancelar</button>
            <button className="btn btn-primary-pets" onClick={savePet} id="btn-save-pet">Guardar</button>
          </>
        }
      >
        <PetForm data={petDialogData} onChange={setPetDialogData} />
      </Dialog>

      <Dialog
        open={eventDialogOpen}
        onClose={closeEventDialog}
        title={`Agregar: ${EVENT_TYPES[eventDialogData?.type]?.label || 'Evento'}`}
        accent="pets"
        footer={
          <>
            <button className="btn btn-ghost" onClick={closeEventDialog}>Cancelar</button>
            <button className="btn btn-primary-pets" onClick={saveEvent} id="btn-save-event">Guardar</button>
          </>
        }
      >
        <EventForm data={eventDialogData} onChange={setEventDialogData} />
      </Dialog>

      <Dialog
        open={dayDialog.open}
        onClose={() => setDayDialog({ open: false, date: '', events: [] })}
        title={`Eventos — ${formatDate(dayDialog.date)}`}
        accent="pets"
      >
        <div className="event-list">
          {dayDialog.events.map((ev, i) => {
            const fullEv = events.find(e => e.type === ev.type && e.date === dayDialog.date && e.petId === activePetId);
            return (
              <div key={i} className="event-item">
                <div className={`event-icon ${EVENT_TYPES[ev.type]?.iconClass}`}>
                  {EVENT_TYPES[ev.type]?.icon}
                </div>
                <div className="event-info">
                  <div className="event-title">{EVENT_TYPES[ev.type]?.label}</div>
                  {fullEv && <div className="event-desc">{eventLabel(fullEv)}</div>}
                </div>
              </div>
            );
          })}
        </div>
      </Dialog>

      <Dialog
        open={deleteConfirm.open}
        onClose={() => setDeleteConfirm({ open: false, petId: null })}
        title="Eliminar mascota"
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
        <p className="text-secondary">
          ¿Eliminar esta mascota y todos sus eventos? Esta acción no se puede deshacer.
        </p>
      </Dialog>
    </div>
  );
}
