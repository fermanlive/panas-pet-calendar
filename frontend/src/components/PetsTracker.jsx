import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  PlusCircle, Edit2, Trash2,
  Pill, Bug,
  Apple, Thermometer, Syringe, X, PawPrint,
  Users, UserPlus, Shield, Globe, Lock, Crown,
  Stethoscope, Copy, Check, ExternalLink, AlertCircle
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

// ── Roles & Permissions Constants ─────────────────────────────
const ROLES = {
  principal: {
    key: 'principal',
    label: 'Dueño Principal',
    badge: '👑 Dueño Principal',
    icon: <Crown size={15} />,
    color: 'hsl(34, 90%, 44%)',
    bg: 'hsla(38, 95%, 50%, 0.12)',
    border: 'hsla(38, 95%, 50%, 0.3)',
    desc: 'Control total: edita asuntos de la mascota, administra los 3 perfiles asociados y conmuta el perfil público.',
  },
  co_owner: {
    key: 'co_owner',
    label: 'Segundo Dueño',
    badge: '✏️ Segundo Dueño',
    icon: <Edit2 size={15} />,
    color: 'hsl(208, 80%, 45%)',
    bg: 'hsla(208, 80%, 50%, 0.12)',
    border: 'hsla(208, 80%, 50%, 0.3)',
    desc: 'Puede editar características del perfil de la mascota y agregar tratamientos/eventos.',
  },
  vet_reader: {
    key: 'vet_reader',
    label: 'Veterinario / Lector',
    badge: '🩺 Veterinario / Lector',
    icon: <Stethoscope size={15} />,
    color: 'hsl(148, 60%, 35%)',
    bg: 'hsla(148, 60%, 40%, 0.12)',
    border: 'hsla(148, 60%, 40%, 0.3)',
    desc: 'Solo lectura de características. Puede registrar tratamientos, vacunas y eventos de salud.',
  },
};

const MAX_ASSOCIATED_PROFILES = 3;

const defaultProfiles = () => [
  { id: 'p-owner-1', name: 'Dueño Principal', email: 'propietario@ejemplo.com', role: 'principal' }
];

// Normalize pet to guarantee multi-profile & public fields exist
const normalizePet = (p) => ({
  ...p,
  isPublic: p.isPublic ?? false,
  associatedProfiles: (p.associatedProfiles && p.associatedProfiles.length > 0)
    ? p.associatedProfiles
    : defaultProfiles(),
});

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
  tick: { label: 'Anti-garrapatas', dotClass: 'dot-tick', iconClass: 'event-icon-tick', icon: <Bug size={14} /> },
  dewormer: { label: 'Desparasitante', dotClass: 'dot-dewormer', iconClass: 'event-icon-dewormer', icon: <Pill size={14} /> },
  illness: { label: 'Enfermedad', dotClass: 'dot-illness', iconClass: 'event-icon-illness', icon: <Thermometer size={14} /> },
  treatment: { label: 'Tratamiento', dotClass: 'dot-treatment', iconClass: 'event-icon-treatment', icon: <Syringe size={14} /> },
};

const ILLNESS_SUBTYPES = ['Diarrea', 'Vómito', 'Fiebre', 'Letargo', 'Inapetencia', 'Otro'];
const FOOD_TYPES = ['Croquetas', 'Comida húmeda', 'BARF/Natural', 'Snacks', 'Otro'];

// ── Empty factories ───────────────────────────────────────────
const MEDICAL_CONDITIONS = [
  { key: 'heartworm', label: 'Arliquia (Dirofilariasis)', emoji: '🦟' },
  { key: 'distemper', label: 'Moquillo (Distemper)', emoji: '🤧' },
  { key: 'parvovirus', label: 'Parvovirus', emoji: '🦠' },
];

const emptyPet = () => ({
  id: uid(), name: '', species: 'dog', breed: '',
  birthdate: '', color: PET_COLORS[0], notes: '',
  adopted: false,
  adoptionDate: '',
  estimatedBirthdate: '',
  medicalHistory: { heartworm: false, distemper: false, parvovirus: false },
  isPublic: false,
  associatedProfiles: defaultProfiles(),
});

const emptyProfile = () => ({
  id: uid(),
  name: '',
  email: '',
  role: 'co_owner',
});

const emptyEvent = (type = 'food', petId = '') => ({
  id: uid(), petId, type, date: today(),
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

const nextDoseForPet = (petId, allEvents, withinDays = 20) => {
  const todayDate = new Date();
  return allEvents
    .filter(e => e.petId === petId && (e.type === 'tick' || e.type === 'dewormer') && e.nextDoseDate)
    .map(e => ({ ...e, diff: Math.ceil((new Date(e.nextDoseDate) - todayDate) / 86400000) }))
    .filter(e => e.diff <= withinDays)
    .sort((a, b) => a.diff - b.diff)[0] || null;
};

const eventLabel = (ev) => {
  switch (ev.type) {
    case 'food': return `${ev.foodBrand || 'Comida'} — ${ev.foodType}${ev.foodWeight ? ` · ${ev.foodWeight}` : ''}${ev.foodPrice ? ` · $${ev.foodPrice}` : ''}`;
    case 'tick': return `Anti-garrapatas${ev.product ? `: ${ev.product}` : ''}`;
    case 'dewormer': return `Desparasitante${ev.product ? `: ${ev.product}` : ''}`;
    case 'illness': return `${ev.illnessSubtype}${ev.illnessNotes ? ` — ${ev.illnessNotes}` : ''}`;
    case 'treatment': return `${ev.treatmentName || 'Tratamiento'}${ev.treatmentEnd ? ` (hasta ${formatDate(ev.treatmentEnd)})` : ''}`;
    default: return ev.type;
  }
};

// ================================================================
// PetForm Component
// ================================================================
function PetForm({ data, onChange, readOnly = false }) {
  if (!data) return null;

  const toggleMedical = (key) => {
    if (readOnly) return;
    onChange({
      ...data,
      medicalHistory: { ...(data.medicalHistory || {}), [key]: !data.medicalHistory?.[key] },
    });
  };

  return (
    <>
      {readOnly && (
        <div style={{
          padding: '0.65rem 0.85rem', borderRadius: 'var(--radius-sm)',
          background: 'hsla(148,60%,40%,0.10)', border: '1px solid hsla(148,60%,40%,0.25)',
          fontSize: '0.82rem', color: 'hsl(148,60%,30%)', display: 'flex', alignItems: 'center', gap: '0.5rem',
          marginBottom: '1rem'
        }}>
          <AlertCircle size={16} /> Modo Solo Lectura: Tu rol no te permite modificar las características principales de la mascota.
        </div>
      )}

      {/* ── Nombre ── */}
      <div className="form-group">
        <label className="form-label">Nombre *</label>
        <input
          className="form-input"
          value={data.name}
          disabled={readOnly}
          onChange={e => onChange({ ...data, name: e.target.value })}
          placeholder="ej. Max"
          autoFocus
        />
      </div>

      {/* ── Especie / Raza ── */}
      <div className="form-row">
        <div className="form-group">
          <label className="form-label">Especie</label>
          <select
            className="form-select"
            value={data.species}
            disabled={readOnly}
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
            disabled={readOnly}
            onChange={e => onChange({ ...data, breed: e.target.value })}
            placeholder="ej. Labrador"
          />
        </div>
      </div>

      {/* ── ¿Adoptado? ── */}
      <div className="form-group">
        <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', cursor: readOnly ? 'not-allowed' : 'pointer', userSelect: 'none' }}>
          <div
            onClick={() => !readOnly && onChange({ ...data, adopted: !data.adopted })}
            style={{
              width: 44, height: 24, borderRadius: 999,
              background: data.adopted ? 'var(--pets-500)' : 'var(--border)',
              position: 'relative', transition: 'background 0.25s',
              cursor: readOnly ? 'not-allowed' : 'pointer', flexShrink: 0, opacity: readOnly ? 0.7 : 1
            }}
          >
            <div style={{
              position: 'absolute', top: 3, left: data.adopted ? 22 : 3,
              width: 18, height: 18, borderRadius: '50%',
              background: '#fff', transition: 'left 0.25s',
              boxShadow: '0 1px 3px rgba(0,0,0,0.2)',
            }} />
          </div>
          <span>🏠 ¿Es adoptado/a?</span>
        </label>
      </div>

      {/* ── Fechas según si es adoptado ── */}
      {data.adopted ? (
        <div className="form-row">
          <div className="form-group">
            <label className="form-label">📅 Fecha de adopción</label>
            <input
              className="form-input"
              type="date"
              disabled={readOnly}
              value={data.adoptionDate || ''}
              onChange={e => onChange({ ...data, adoptionDate: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label className="form-label">🎂 Cumpleaños estimado</label>
            <input
              className="form-input"
              type="date"
              disabled={readOnly}
              value={data.estimatedBirthdate || ''}
              onChange={e => onChange({ ...data, estimatedBirthdate: e.target.value })}
            />
          </div>
        </div>
      ) : (
        <div className="form-group">
          <label className="form-label">Fecha de nacimiento</label>
          <input
            className="form-input"
            type="date"
            disabled={readOnly}
            value={data.birthdate}
            onChange={e => onChange({ ...data, birthdate: e.target.value })}
          />
        </div>
      )}

      {/* ── Antecedentes médicos ── */}
      <div className="form-group">
        <label className="form-label" style={{ marginBottom: '0.5rem' }}>🏥 Antecedentes médicos</label>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
          {MEDICAL_CONDITIONS.map(({ key, label, emoji }) => (
            <label
              key={key}
              style={{
                display: 'flex', alignItems: 'center', gap: '0.65rem',
                cursor: readOnly ? 'not-allowed' : 'pointer', padding: '0.55rem 0.75rem',
                borderRadius: 'var(--radius-sm)',
                background: data.medicalHistory?.[key] ? 'hsla(4,75%,52%,0.08)' : 'var(--surface-2)',
                border: `1.5px solid ${data.medicalHistory?.[key] ? 'hsla(4,75%,52%,0.35)' : 'var(--border)'}`,
                transition: 'all 0.18s',
                userSelect: 'none',
                opacity: readOnly ? 0.8 : 1
              }}
            >
              <input
                type="checkbox"
                disabled={readOnly}
                checked={!!data.medicalHistory?.[key]}
                onChange={() => toggleMedical(key)}
                style={{ accentColor: 'var(--danger)', width: 16, height: 16, cursor: readOnly ? 'not-allowed' : 'pointer' }}
              />
              <span style={{ fontSize: '1rem' }}>{emoji}</span>
              <span style={{
                fontSize: '0.875rem', fontWeight: 500,
                color: data.medicalHistory?.[key] ? 'var(--danger)' : 'var(--text-primary)',
              }}>{label}</span>
            </label>
          ))}
        </div>
      </div>

      {/* ── Color ── */}
      <div className="form-group">
        <label className="form-label">Color de acento</label>
        <div className="color-chips">
          {PET_COLORS.map(c => (
            <button
              key={c}
              type="button"
              disabled={readOnly}
              className={`color-chip ${data.color === c ? 'selected' : ''}`}
              style={{ background: c, opacity: readOnly ? 0.7 : 1 }}
              onClick={() => !readOnly && onChange({ ...data, color: c })}
              aria-label={`Color ${c}`}
            />
          ))}
        </div>
      </div>

      {/* ── Notas ── */}
      <div className="form-group">
        <label className="form-label">Notas</label>
        <textarea
          className="form-textarea"
          disabled={readOnly}
          value={data.notes}
          onChange={e => onChange({ ...data, notes: e.target.value })}
          placeholder="Notas adicionales..."
        />
      </div>
    </>
  );
}

// ================================================================
// ProfileForm Component (Dialog to add/edit an associated profile)
// ================================================================
function ProfileForm({ data, onChange }) {
  if (!data) return null;

  return (
    <>
      <div className="form-group">
        <label className="form-label">Nombre del usuario o profesional *</label>
        <input
          className="form-input"
          value={data.name}
          onChange={e => onChange({ ...data, name: e.target.value })}
          placeholder="ej. Dra. Laura Pérez (Veterinaria) / Carlos (Co-dueño)"
          autoFocus
        />
      </div>

      <div className="form-group">
        <label className="form-label">Correo electrónico</label>
        <input
          className="form-input"
          type="email"
          value={data.email}
          onChange={e => onChange({ ...data, email: e.target.value })}
          placeholder="ej. contacto@veterinaria.com"
        />
      </div>

      <div className="form-group">
        <label className="form-label">Rol y Permisos</label>
        <select
          className="form-select"
          value={data.role}
          onChange={e => onChange({ ...data, role: e.target.value })}
        >
          <option value="co_owner">✏️ Segundo Dueño (Edita características + Agrega eventos)</option>
          <option value="vet_reader">🩺 Veterinario / Lector (Solo lectura características + Agrega eventos)</option>
        </select>
        <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '0.4rem', display: 'block', lineHeight: 1.4 }}>
          {data.role === 'co_owner'
            ? '📌 Puede modificar los datos de la mascota (nombre, raza, antecedentes) y agregar tratamientos o eventos.'
            : '📌 No puede editar los datos principales de la mascota, pero SÍ tiene acceso para registrar tratamientos, vacunas y eventos clínicos.'}
        </span>
      </div>
    </>
  );
}

// ================================================================
// EventForm Component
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

      {(data.type === 'tick' || data.type === 'dewormer') && (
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
  const [pets, setPets] = useState(() => load(LS_PETS, []).map(normalizePet));
  const [events, setEvents] = useState(() => load(LS_EVENTS, []));

  const [activePetId, setActivePetId] = useState(null);
  const [activeTab, setActiveTab] = useState('overview');

  // Simulated active user role for testing permissions
  const [activeRole, setActiveRole] = useState('principal');

  const [petDialogOpen, setPetDialogOpen] = useState(false);
  const [petDialogData, setPetDialogData] = useState(null);

  // Associated profile dialog state
  const [profileDialogOpen, setProfileDialogOpen] = useState(false);
  const [profileDialogData, setProfileDialogData] = useState(null);
  const [profileError, setProfileError] = useState('');

  const [eventDialogOpen, setEventDialogOpen] = useState(false);
  const [eventDialogData, setEventDialogData] = useState(null);
  const [dayDialog, setDayDialog] = useState({ open: false, date: '', events: [] });
  const [deleteConfirm, setDeleteConfirm] = useState({ open: false, petId: null });
  const [histFilter, setHistFilter] = useState({ month: '', type: 'all' });

  const [copiedUrl, setCopiedUrl] = useState(false);

  useEffect(() => save(LS_PETS, pets), [pets]);
  useEffect(() => save(LS_EVENTS, events), [events]);

  const activePetRaw = pets.find(p => p.id === activePetId);
  const activePet = activePetRaw ? normalizePet(activePetRaw) : null;
  const petEvents = events.filter(e => e.petId === activePetId);
  const calEvents = petEvents.map(e => ({ date: e.date, type: e.type }));

  // Permissions according to active simulated role
  const canManagePet = activeRole === 'principal';
  const canEditCharacteristics = activeRole === 'principal' || activeRole === 'co_owner';
  const canAddEvents = true; // All 3 associated profiles can add events!

  // ── Pet CRUD ─────────────────────────────────────────────────
  const MAX_PETS = 4;
  const atLimit = pets.length >= MAX_PETS;
  const openNewPet = () => { if (atLimit) return; setPetDialogData(emptyPet()); setPetDialogOpen(true); };
  const openEditPet = (pet) => { setPetDialogData({ ...normalizePet(pet) }); setPetDialogOpen(true); };
  const closePetDialog = () => { setPetDialogOpen(false); setPetDialogData(null); };

  const savePet = () => {
    const d = petDialogData;
    if (!d?.name?.trim()) return;
    const isNew = !pets.some(p => p.id === d.id);
    if (isNew && atLimit) return;
    setPets(prev => {
      const idx = prev.findIndex(p => p.id === d.id);
      if (idx >= 0) { const n = [...prev]; n[idx] = d; return n; }
      return [...prev, d];
    });
    setActivePetId(d.id);
    closePetDialog();
  };

  const deletePet = (id) => {
    if (!canManagePet) return;
    setPets(prev => prev.filter(p => p.id !== id));
    setEvents(prev => prev.filter(e => e.petId !== id));
    if (activePetId === id) setActivePetId(null);
    setDeleteConfirm({ open: false, petId: null });
  };

  // ── Toggle Public Profile ─────────────────────────────────────
  const togglePublicProfile = () => {
    if (!canManagePet || !activePet) return;
    const updated = { ...activePet, isPublic: !activePet.isPublic };
    setPets(prev => prev.map(p => p.id === activePet.id ? updated : p));
  };

  const copyPublicLink = () => {
    if (!activePet) return;
    const url = `${window.location.origin}/public/pet/${activePet.id}`;
    navigator.clipboard.writeText(url);
    setCopiedUrl(true);
    setTimeout(() => setCopiedUrl(false), 2500);
  };

  // ── Associated Profiles CRUD (Max 3) ─────────────────────────
  const openAddProfile = () => {
    if (!canManagePet) return;
    setProfileError('');
    if (activePet.associatedProfiles.length >= MAX_ASSOCIATED_PROFILES) {
      setProfileError('Límite de 3 perfiles alcanzado. No se pueden agregar más perfiles a esta mascota.');
      return;
    }
    setProfileDialogData(emptyProfile());
    setProfileDialogOpen(true);
  };

  const openEditProfile = (profile) => {
    if (!canManagePet) return;
    setProfileError('');
    setProfileDialogData({ ...profile });
    setProfileDialogOpen(true);
  };

  const closeProfileDialog = () => {
    setProfileDialogOpen(false);
    setProfileDialogData(null);
    setProfileError('');
  };

  const saveAssociatedProfile = () => {
    const prof = profileDialogData;
    if (!prof?.name?.trim()) return;

    const currentProfiles = activePet.associatedProfiles || [];
    const isNew = !currentProfiles.some(p => p.id === prof.id);

    if (isNew && currentProfiles.length >= MAX_ASSOCIATED_PROFILES) {
      setProfileError(`Máximo ${MAX_ASSOCIATED_PROFILES} perfiles asociados permitidos por mascota.`);
      return;
    }

    let updatedProfiles;
    if (isNew) {
      updatedProfiles = [...currentProfiles, prof];
    } else {
      updatedProfiles = currentProfiles.map(p => p.id === prof.id ? prof : p);
    }

    const updatedPet = { ...activePet, associatedProfiles: updatedProfiles };
    setPets(prev => prev.map(p => p.id === activePet.id ? updatedPet : p));
    closeProfileDialog();
  };

  const deleteAssociatedProfile = (profId) => {
    if (!canManagePet) return;
    const updatedProfiles = activePet.associatedProfiles.filter(p => p.id !== profId);
    const updatedPet = { ...activePet, associatedProfiles: updatedProfiles };
    setPets(prev => prev.map(p => p.id === activePet.id ? updatedPet : p));
  };

  // ── Event CRUD ───────────────────────────────────────────────
  const openNewEvent = (type = 'food') => {
    setEventDialogData(emptyEvent(type, activePetId));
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
          <p className="section-subtitle">Seguimiento de salud, alimentación, tratamientos y perfiles asociados</p>
        </div>
        <button
          className="btn btn-primary-pets"
          onClick={openNewPet}
          id="btn-add-pet"
          disabled={atLimit}
          title={atLimit ? 'Límite de 4 mascotas alcanzado' : undefined}
          style={atLimit ? { opacity: 0.45, cursor: 'not-allowed' } : undefined}
        >
          <PlusCircle size={16} /> Nueva Mascota
          {atLimit && (
            <span style={{
              marginLeft: '0.4rem', fontSize: '0.7rem', fontWeight: 700,
              background: 'hsla(0,0%,100%,0.25)', borderRadius: 999,
              padding: '0.05rem 0.4rem',
            }}>4/4</span>
          )}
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
            color: atLimit ? 'var(--danger)' : 'var(--text-muted)',
            fontWeight: atLimit ? 700 : 400,
          }}>{pets.length}/{MAX_PETS} mascota{pets.length !== 1 ? 's' : ''}{atLimit ? ' · límite alcanzado' : ''}</span>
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
        <div className="pets-grid" style={{ marginBottom: '1.5rem' }}>
          {pets.map(pet => {
            const sp = getSpecies(pet.species);
            const evCount = events.filter(e => e.petId === pet.id).length;
            const normP = normalizePet(pet);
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
                    <button
                      className="btn-icon"
                      onClick={() => openEditPet(pet)}
                      disabled={!canEditCharacteristics}
                      title={!canEditCharacteristics ? 'No tienes permiso para editar' : 'Editar'}
                      aria-label="Editar"
                    >
                      <Edit2 size={13} />
                    </button>
                    {canManagePet && (
                      <button
                        className="btn-icon"
                        style={{ color: 'var(--danger)' }}
                        onClick={() => setDeleteConfirm({ open: true, petId: pet.id })}
                        aria-label="Eliminar"
                      >
                        <Trash2 size={13} />
                      </button>
                    )}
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

                {/* Profile count & Public badge */}
                <div style={{ display: 'flex', gap: '0.4rem', marginTop: '0.5rem', flexWrap: 'wrap' }}>
                  <span style={{
                    fontSize: '0.7rem', fontWeight: 600, padding: '0.15rem 0.45rem', borderRadius: 999,
                    background: 'var(--surface-2)', border: '1px solid var(--border)', color: 'var(--text-secondary)'
                  }}>
                    👥 {normP.associatedProfiles.length}/3 Perfiles
                  </span>
                  {normP.isPublic ? (
                    <span style={{
                      fontSize: '0.7rem', fontWeight: 700, padding: '0.15rem 0.45rem', borderRadius: 999,
                      background: 'hsla(145,65%,42%,0.12)', color: 'hsl(145,65%,35%)', border: '1px solid hsla(145,65%,42%,0.25)'
                    }}>
                      🌐 Público
                    </span>
                  ) : (
                    <span style={{
                      fontSize: '0.7rem', fontWeight: 600, padding: '0.15rem 0.45rem', borderRadius: 999,
                      background: 'hsla(0,0%,50%,0.08)', color: 'var(--text-muted)', border: '1px solid var(--border)'
                    }}>
                      🔒 Privado
                    </span>
                  )}
                </div>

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
          {/* Simulated Role Switcher Bar */}
          <div style={{
            padding: '0.75rem 1rem', borderRadius: 'var(--radius)',
            background: 'var(--surface-2)', border: '1px solid var(--border)',
            marginBottom: '1.25rem', display: 'flex', alignItems: 'center',
            justify: 'space-between', flexWrap: 'wrap', gap: '0.75rem'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
              <Shield size={16} style={{ color: 'var(--pets-500)' }} />
              <span style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                Simular Rol de Acceso:
              </span>
            </div>
            <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
              {Object.values(ROLES).map(r => (
                <button
                  key={r.key}
                  onClick={() => setActiveRole(r.key)}
                  style={{
                    padding: '0.3rem 0.65rem', borderRadius: 'var(--radius-full)',
                    fontSize: '0.78rem', fontWeight: 700, cursor: 'pointer',
                    background: activeRole === r.key ? r.bg : 'var(--bg-card)',
                    color: activeRole === r.key ? r.color : 'var(--text-secondary)',
                    border: `1.5px solid ${activeRole === r.key ? r.border : 'var(--border)'}`,
                    transition: 'all 0.2s', display: 'flex', alignItems: 'center', gap: '0.3rem'
                  }}
                >
                  {r.icon} {r.label}
                </button>
              ))}
            </div>
          </div>

          {/* Active Role Description Banner */}
          <div style={{
            padding: '0.65rem 0.85rem', borderRadius: 'var(--radius-sm)',
            background: currentRoleConfig.bg, border: `1px solid ${currentRoleConfig.border}`,
            fontSize: '0.8rem', color: currentRoleConfig.color, marginBottom: '1.25rem',
            display: 'flex', alignItems: 'center', gap: '0.5rem'
          }}>
            {currentRoleConfig.icon}
            <div>
              <strong>{currentRoleConfig.badge}:</strong> {currentRoleConfig.desc}
            </div>
          </div>

          {/* Active Pet Header */}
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
              {['overview', 'calendar', 'history', 'profile', 'access'].map(tab => (
                <button
                  key={tab}
                  className={`module-tab ${activeTab === tab ? 'active-pets' : ''}`}
                  onClick={() => setActiveTab(tab)}
                >
                  {{
                    overview: 'Resumen',
                    calendar: 'Calendario',
                    history: 'Historial',
                    profile: 'Perfil',
                    access: `Perfiles (3) & Público`,
                  }[tab]}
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

          {/* ── Perfil de la Mascota ── */}
          {activeTab === 'profile' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>

              {/* Header del perfil */}
              <div style={{
                display: 'flex', alignItems: 'center', gap: '0.75rem',
                padding: '1rem 1.25rem',
                borderRadius: 'var(--radius)',
                background: `linear-gradient(135deg, ${activePet.color}18, ${activePet.color}08)`,
                border: `1.5px solid ${activePet.color}30`,
              }}>
                <div style={{
                  width: 52, height: 52, borderRadius: '50%',
                  background: `${activePet.color}25`, border: `2px solid ${activePet.color}`,
                  display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.6rem',
                }}>
                  {getSpecies(activePet.species).emoji}
                </div>
                <div>
                  <div style={{ fontWeight: 800, fontSize: '1.1rem', color: 'var(--text-primary)' }}>
                    {activePet.name}
                  </div>
                  <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                    {getSpecies(activePet.species).label}{activePet.breed && ` · ${activePet.breed}`}
                  </div>
                </div>
                {activePet.adopted && (
                  <span style={{
                    marginLeft: 'auto', fontSize: '0.72rem', fontWeight: 700,
                    padding: '0.25rem 0.65rem', borderRadius: 999,
                    background: 'hsla(270,60%,55%,0.15)', color: 'hsl(270,60%,55%)',
                    border: '1px solid hsla(270,60%,55%,0.3)',
                  }}>🏠 Adoptado/a</span>
                )}
              </div>

              {/* Fechas */}
              <div>
                <div style={{ fontSize: '0.7rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--text-muted)', marginBottom: '0.6rem' }}>
                  📅 Fechas
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                  {activePet.adopted ? (
                    <>
                      {activePet.adoptionDate && (
                        <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0.6rem 0.85rem', borderRadius: 'var(--radius-sm)', background: 'var(--surface-2)', border: '1px solid var(--border)' }}>
                          <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Fecha de adopción</span>
                          <span style={{ fontWeight: 700, fontSize: '0.85rem' }}>{formatDate(activePet.adoptionDate)}</span>
                        </div>
                      )}
                      {activePet.estimatedBirthdate ? (
                        <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0.6rem 0.85rem', borderRadius: 'var(--radius-sm)', background: 'hsla(270,60%,55%,0.07)', border: '1px solid hsla(270,60%,55%,0.2)' }}>
                          <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>🎂 Cumpleaños estimado</span>
                          <span style={{ fontWeight: 700, fontSize: '0.85rem', color: 'hsl(270,60%,55%)' }}>
                            {formatDate(activePet.estimatedBirthdate)}
                            {calcAge(activePet.estimatedBirthdate) && ` · ${calcAge(activePet.estimatedBirthdate)} ~`}
                          </span>
                        </div>
                      ) : (
                        <div style={{ padding: '0.6rem 0.85rem', borderRadius: 'var(--radius-sm)', background: 'var(--surface-2)', border: '1px solid var(--border)', fontSize: '0.82rem', color: 'var(--text-muted)', fontStyle: 'italic' }}>
                          Sin cumpleaños estimado
                        </div>
                      )}
                    </>
                  ) : activePet.birthdate ? (
                    <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0.6rem 0.85rem', borderRadius: 'var(--radius-sm)', background: 'var(--surface-2)', border: '1px solid var(--border)' }}>
                      <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Fecha de nacimiento</span>
                      <span style={{ fontWeight: 700, fontSize: '0.85rem' }}>
                        {formatDate(activePet.birthdate)}
                        {calcAge(activePet.birthdate) && ` · ${calcAge(activePet.birthdate)}`}
                      </span>
                    </div>
                  ) : (
                    <div style={{ padding: '0.6rem 0.85rem', borderRadius: 'var(--radius-sm)', background: 'var(--surface-2)', border: '1px solid var(--border)', fontSize: '0.82rem', color: 'var(--text-muted)', fontStyle: 'italic' }}>
                      Sin fecha registrada
                    </div>
                  )}
                </div>
              </div>

              {/* Antecedentes médicos */}
              <div>
                <div style={{ fontSize: '0.7rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--text-muted)', marginBottom: '0.6rem' }}>
                  🏥 Antecedentes médicos
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                  {MEDICAL_CONDITIONS.map(({ key, label, emoji }) => {
                    const hasIt = !!activePet.medicalHistory?.[key];
                    return (
                      <div key={key} style={{
                        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                        padding: '0.6rem 0.85rem', borderRadius: 'var(--radius-sm)',
                        background: hasIt ? 'hsla(4,75%,52%,0.07)' : 'var(--surface-2)',
                        border: `1px solid ${hasIt ? 'hsla(4,75%,52%,0.25)' : 'var(--border)'}`,
                      }}>
                        <span style={{ fontSize: '0.85rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                          <span>{emoji}</span> {label}
                        </span>
                        <span style={{
                          fontSize: '0.72rem', fontWeight: 700, padding: '0.15rem 0.55rem',
                          borderRadius: 999,
                          background: hasIt ? 'hsla(4,75%,52%,0.15)' : 'hsla(0,0%,50%,0.1)',
                          color: hasIt ? 'var(--danger)' : 'var(--text-muted)',
                          border: `1px solid ${hasIt ? 'hsla(4,75%,52%,0.3)' : 'hsla(0,0%,50%,0.15)'}`,
                        }}>
                          {hasIt ? '✓ Sí' : 'No'}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Notas */}
              {activePet.notes && (
                <div>
                  <div style={{ fontSize: '0.7rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--text-muted)', marginBottom: '0.6rem' }}>
                    📝 Notas
                  </div>
                  <div style={{
                    padding: '0.75rem 0.85rem', borderRadius: 'var(--radius-sm)',
                    background: 'var(--surface-2)', border: '1px solid var(--border)',
                    fontSize: '0.875rem', color: 'var(--text-secondary)', lineHeight: 1.6,
                  }}>
                    {activePet.notes}
                  </div>
                </div>
              )}

              {/* Editar perfil button / permission warning */}
              {canEditCharacteristics ? (
                <button
                  className="btn btn-ghost"
                  style={{ alignSelf: 'flex-start', fontSize: '0.82rem' }}
                  onClick={() => openEditPet(activePet)}
                >
                  <Edit2 size={13} /> Editar perfil y características
                </button>
              ) : (
                <div style={{
                  padding: '0.65rem 0.85rem', borderRadius: 'var(--radius-sm)',
                  background: 'hsla(148,60%,40%,0.08)', border: '1px solid hsla(148,60%,40%,0.2)',
                  fontSize: '0.8rem', color: 'hsl(148,60%,30%)', display: 'flex', alignItems: 'center', gap: '0.4rem'
                }}>
                  <Lock size={14} /> El rol <strong>Veterinario / Lector</strong> no tiene permisos para editar las características principales del perfil.
                </div>
              )}
            </div>
          )}

          {/* ── Perfiles & Público Tab ── */}
          {activeTab === 'access' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>

              {/* Card 1: Perfiles Asociados (Máximo 3) */}
              <div className="card" style={{ padding: '1.25rem', border: '1px solid var(--border)' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem', flexWrap: 'wrap', gap: '0.5rem' }}>
                  <div>
                    <h3 style={{ fontSize: '1rem', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <Users size={18} style={{ color: 'var(--pets-500)' }} /> Perfiles Asociados
                    </h3>
                    <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)', margin: '0.2rem 0 0' }}>
                      Hasta máximo 3 perfiles (ej. 2 dueños y 1 veterinario). Todos pueden registrar eventos y tratamientos.
                    </p>
                  </div>

                  <span style={{
                    fontSize: '0.78rem', fontWeight: 700, padding: '0.2rem 0.65rem',
                    borderRadius: 999, background: 'var(--surface-2)', border: '1px solid var(--border)'
                  }}>
                    {activePet.associatedProfiles.length}/3 perfiles
                  </span>
                </div>

                {/* Profiles list */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginBottom: '1.25rem' }}>
                  {activePet.associatedProfiles.map(prof => {
                    const rCfg = ROLES[prof.role] || ROLES.co_owner;
                    return (
                      <div key={prof.id} style={{
                        padding: '0.85rem 1rem', borderRadius: 'var(--radius-sm)',
                        background: 'var(--surface-2)', border: '1px solid var(--border)',
                        display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.75rem'
                      }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                          <div style={{
                            width: 38, height: 38, borderRadius: '50%',
                            background: rCfg.bg, border: `1.5px solid ${rCfg.border}`,
                            color: rCfg.color, display: 'flex', alignItems: 'center', justifyContent: 'center'
                          }}>
                            {rCfg.icon}
                          </div>
                          <div>
                            <div style={{ fontWeight: 700, fontSize: '0.9rem', color: 'var(--text-primary)' }}>
                              {prof.name}
                            </div>
                            {prof.email && (
                              <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{prof.email}</div>
                            )}
                            <div style={{ fontSize: '0.75rem', color: rCfg.color, fontWeight: 600, marginTop: '0.1rem' }}>
                              {rCfg.badge}
                            </div>
                          </div>
                        </div>

                        {canManagePet && (
                          <div style={{ display: 'flex', gap: '0.4rem' }}>
                            {prof.role !== 'principal' && (
                              <>
                                <button
                                  className="btn-icon"
                                  onClick={() => openEditProfile(prof)}
                                  title="Editar perfil asociado"
                                  aria-label="Editar perfil"
                                >
                                  <Edit2 size={13} />
                                </button>
                                <button
                                  className="btn-icon"
                                  style={{ color: 'var(--danger)' }}
                                  onClick={() => deleteAssociatedProfile(prof.id)}
                                  title="Eliminar perfil asociado"
                                  aria-label="Eliminar perfil"
                                >
                                  <Trash2 size={13} />
                                </button>
                              </>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>

                {/* Add profile button */}
                {canManagePet ? (
                  <button
                    className="btn btn-ghost"
                    onClick={openAddProfile}
                    disabled={activePet.associatedProfiles.length >= MAX_ASSOCIATED_PROFILES}
                    style={{
                      fontSize: '0.85rem', width: '100%', justifyContent: 'center',
                      opacity: activePet.associatedProfiles.length >= MAX_ASSOCIATED_PROFILES ? 0.5 : 1
                    }}
                  >
                    <UserPlus size={16} />
                    {activePet.associatedProfiles.length >= MAX_ASSOCIATED_PROFILES
                      ? 'Límite máximo de 3 perfiles alcanzado'
                      : 'Agregar Perfil Asociado (Máx 3)'}
                  </button>
                ) : (
                  <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', textAlign: 'center' }}>
                    Solo el <strong>Dueño Principal</strong> puede agregar o administrar perfiles asociados.
                  </div>
                )}
              </div>

              {/* Card 2: Perfil Público y Registro Clínico */}
              <div className="card" style={{ padding: '1.25rem', border: '1px solid var(--border)' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem', flexWrap: 'wrap', gap: '0.75rem' }}>
                  <div>
                    <h3 style={{ fontSize: '1rem', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <Globe size={18} style={{ color: activePet.isPublic ? 'var(--success)' : 'var(--text-muted)' }} /> Perfil Público & Historia Clínica
                    </h3>
                    <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)', margin: '0.2rem 0 0' }}>
                      Permite compartir los detalles y tratamientos de la mascota mediante un enlace público.
                    </p>
                  </div>

                  {/* Toggle switch */}
                  <label style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', cursor: canManagePet ? 'pointer' : 'not-allowed' }}>
                    <span style={{ fontSize: '0.8rem', fontWeight: 700, color: activePet.isPublic ? 'var(--success)' : 'var(--text-muted)' }}>
                      {activePet.isPublic ? 'Público Activado' : 'Desactivado'}
                    </span>
                    <div
                      onClick={togglePublicProfile}
                      style={{
                        width: 46, height: 24, borderRadius: 999,
                        background: activePet.isPublic ? 'var(--success)' : 'var(--border)',
                        position: 'relative', transition: 'background 0.25s',
                        cursor: canManagePet ? 'pointer' : 'not-allowed', opacity: canManagePet ? 1 : 0.6
                      }}
                    >
                      <div style={{
                        position: 'absolute', top: 3, left: activePet.isPublic ? 25 : 3,
                        width: 18, height: 18, borderRadius: '50%',
                        background: '#fff', transition: 'left 0.25s',
                        boxShadow: '0 1px 3px rgba(0,0,0,0.2)',
                      }} />
                    </div>
                  </label>
                </div>

                {activePet.isPublic ? (
                  <div style={{
                    padding: '1rem', borderRadius: 'var(--radius-sm)',
                    background: 'hsla(145,65%,42%,0.08)', border: '1px solid hsla(145,65%,42%,0.25)',
                    display: 'flex', flexDirection: 'column', gap: '0.75rem'
                  }}>
                    <div style={{ fontSize: '0.85rem', color: 'hsl(145,65%,28%)', fontWeight: 600 }}>
                      🌐 El perfil público de <strong>{activePet.name}</strong> está activo. Cualquier persona con el enlace podrá ver su historia clínica y tratamientos.
                    </div>
                    <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                      <button
                        className="btn btn-ghost btn-sm"
                        onClick={copyPublicLink}
                        style={{ gap: '0.4rem' }}
                      >
                        {copiedUrl ? <Check size={14} style={{ color: 'var(--success)' }} /> : <Copy size={14} />}
                        {copiedUrl ? '¡Enlace copiado!' : 'Copiar enlace público'}
                      </button>
                      <Link
                        to={`/public/pet/${activePet.id}`}
                        target="_blank"
                        className="btn btn-primary-pets btn-sm"
                        style={{ gap: '0.4rem', textDecoration: 'none' }}
                      >
                        <ExternalLink size={14} /> Ver Perfil Público
                      </Link>
                    </div>
                  </div>
                ) : (
                  <div style={{
                    padding: '1rem', borderRadius: 'var(--radius-sm)',
                    background: 'var(--surface-2)', border: '1px solid var(--border)',
                    fontSize: '0.82rem', color: 'var(--text-muted)'
                  }}>
                    🔒 El perfil está en modo <strong>privado</strong>. Solo los perfiles asociados autorizados pueden acceder a la información médica de {activePet.name}.
                    {!canManagePet && (
                      <div style={{ marginTop: '0.4rem', color: 'var(--text-secondary)' }}>
                        *(Solo el Dueño Principal puede activar el perfil público)*
                      </div>
                    )}
                  </div>
                )}
              </div>

            </div>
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

      {/* Pet Dialog */}
      <Dialog
        open={petDialogOpen}
        onClose={closePetDialog}
        title={pets.some(p => p.id === petDialogData?.id) ? 'Editar Mascota' : 'Nueva Mascota'}
        accent="pets"
        footer={
          <>
            <button className="btn btn-ghost" onClick={closePetDialog}>Cancelar</button>
            {canEditCharacteristics && (
              <button className="btn btn-primary-pets" onClick={savePet} id="btn-save-pet">Guardar</button>
            )}
          </>
        }
      >
        <PetForm data={petDialogData} onChange={setPetDialogData} readOnly={!canEditCharacteristics} />
      </Dialog>

      {/* Associated Profile Dialog */}
      <Dialog
        open={profileDialogOpen}
        onClose={closeProfileDialog}
        title={profileDialogData?.id && activePet?.associatedProfiles?.some(p => p.id === profileDialogData.id) ? 'Editar Perfil Asociado' : 'Agregar Perfil Asociado (Máx 3)'}
        accent="pets"
        footer={
          <>
            <button className="btn btn-ghost" onClick={closeProfileDialog}>Cancelar</button>
            <button className="btn btn-primary-pets" onClick={saveAssociatedProfile}>Guardar Perfil</button>
          </>
        }
      >
        {profileError && (
          <div style={{
            padding: '0.6rem 0.85rem', borderRadius: 'var(--radius-sm)',
            background: 'hsla(4,75%,52%,0.10)', border: '1px solid hsla(4,75%,52%,0.25)',
            fontSize: '0.82rem', color: 'var(--danger)', marginBottom: '1rem'
          }}>
            {profileError}
          </div>
        )}
        <ProfileForm data={profileDialogData} onChange={setProfileDialogData} />
      </Dialog>

      {/* Event Dialog */}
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

      {/* Day events Dialog */}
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

      {/* Delete confirm Dialog */}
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
