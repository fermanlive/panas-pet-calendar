import { useParams, Link } from 'react-router-dom';
import { PawPrint, Lock, Syringe, Pill, Bug, Thermometer, Apple, Heart, CheckCircle2, ArrowLeft } from 'lucide-react';

const LS_PETS = 'petcar_pets';
const LS_EVENTS = 'petcar_pet_events';

const load = (key, def) => {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? def;
  } catch {
    return def;
  }
};

const SPECIES = [
  { value: 'dog', label: 'Perro', emoji: '🐶' },
  { value: 'cat', label: 'Gato', emoji: '🐱' },
  { value: 'rabbit', label: 'Conejo', emoji: '🐰' },
  { value: 'bird', label: 'Pájaro', emoji: '🐦' },
  { value: 'other', label: 'Otro', emoji: '🐾' },
];

const getSpecies = (s) => SPECIES.find(x => x.value === s) || SPECIES[4];

const formatDate = (str) => {
  if (!str) return '';
  const [y, m, d] = str.split('-');
  return `${d}/${m}/${y}`;
};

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

const EVENT_TYPES = {
  food: { label: 'Comida', iconClass: 'event-icon-food', icon: <Apple size={16} /> },
  tick: { label: 'Anti-garrapatas', iconClass: 'event-icon-tick', icon: <Bug size={16} /> },
  dewormer: { label: 'Desparasitante', iconClass: 'event-icon-dewormer', icon: <Pill size={16} /> },
  illness: { label: 'Enfermedad / Sintoma', iconClass: 'event-icon-illness', icon: <Thermometer size={16} /> },
  treatment: { label: 'Tratamiento Médico', iconClass: 'event-icon-treatment', icon: <Syringe size={16} /> },
};

const MEDICAL_CONDITIONS = [
  { key: 'heartworm', label: 'Arliquia (Dirofilariasis)', emoji: '🦟' },
  { key: 'distemper', label: 'Moquillo (Distemper)', emoji: '🤧' },
  { key: 'parvovirus', label: 'Parvovirus', emoji: '🦠' },
];

const eventLabel = (ev) => {
  switch (ev.type) {
    case 'food': return `${ev.foodBrand || 'Comida'} — ${ev.foodType}${ev.foodWeight ? ` · ${ev.foodWeight}` : ''}`;
    case 'tick': return `Anti-garrapatas${ev.product ? `: ${ev.product}` : ''}`;
    case 'dewormer': return `Desparasitante${ev.product ? `: ${ev.product}` : ''}`;
    case 'illness': return `${ev.illnessSubtype}${ev.illnessNotes ? ` — ${ev.illnessNotes}` : ''}`;
    case 'treatment': return `${ev.treatmentName || 'Tratamiento'}${ev.treatmentEnd ? ` (hasta ${formatDate(ev.treatmentEnd)})` : ''}${ev.treatmentNotes ? ` — ${ev.treatmentNotes}` : ''}`;
    default: return ev.type;
  }
};

export default function PublicPetProfilePage() {
  const { petId } = useParams();
  const pets = load(LS_PETS, []);
  const events = load(LS_EVENTS, []);

  const pet = pets.find(p => p.id === petId);
  const petEvents = events
    .filter(e => e.petId === petId)
    .sort((a, b) => b.date.localeCompare(a.date));

  // Treatments specific filtering for clinical history summary
  const treatmentsList = petEvents.filter(e => e.type === 'treatment');

  if (!pet) {
    return (
      <div className="landing-layout" style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '2rem' }}>
        <div className="card" style={{ maxWidth: 460, textAlign: 'center', padding: '2.5rem 2rem' }}>
          <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>🐾</div>
          <h2 style={{ fontSize: '1.4rem', fontWeight: 800, marginBottom: '0.5rem' }}>Mascota no encontrada</h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '1.5rem' }}>
            El enlace que consultaste no corresponde a ninguna mascota registrada.
          </p>
          <Link to="/" className="btn btn-primary-pets">
            <ArrowLeft size={16} /> Volver al inicio
          </Link>
        </div>
      </div>
    );
  }

  if (!pet.isPublic) {
    return (
      <div className="landing-layout" style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '2rem' }}>
        <div className="card" style={{ maxWidth: 480, textAlign: 'center', padding: '2.5rem 2rem' }}>
          <div style={{
            width: 64, height: 64, borderRadius: '50%', background: 'hsla(4,75%,52%,0.12)',
            color: 'var(--danger)', display: 'flex', alignItems: 'center', justifyContent: 'center',
            margin: '0 auto 1.25rem', border: '2px solid hsla(4,75%,52%,0.3)'
          }}>
            <Lock size={32} />
          </div>
          <h2 style={{ fontSize: '1.35rem', fontWeight: 800, marginBottom: '0.5rem' }}>Perfil Privado</h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', lineHeight: 1.6, marginBottom: '1.5rem' }}>
            El perfil público de <strong>{pet.name}</strong> está desactivado actualmente por su dueño/a.
          </p>
          <Link to="/" className="btn btn-ghost">
            <ArrowLeft size={16} /> Ir a Panas
          </Link>
        </div>
      </div>
    );
  }

  const sp = getSpecies(pet.species);

  return (
    <div className="landing-layout" style={{ minHeight: '100vh', padding: '2rem 1rem' }}>
      <div style={{ maxWidth: 760, margin: '0 auto' }}>
        {/* Top Header */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
          <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', textDecoration: 'none' }}>
            <PawPrint size={24} style={{ color: 'var(--pets-500)' }} />
            <span style={{ fontWeight: 800, fontSize: '1.2rem', color: 'var(--pets-500)' }}>Panas</span>
          </Link>
          <span style={{
            display: 'flex', alignItems: 'center', gap: '0.4rem',
            padding: '0.3rem 0.75rem', borderRadius: 999,
            background: 'hsla(145,65%,42%,0.12)', color: 'hsl(145,65%,36%)',
            border: '1px solid hsla(145,65%,42%,0.3)', fontSize: '0.78rem', fontWeight: 700
          }}>
            <CheckCircle2 size={14} /> Historia Clínica Pública
          </span>
        </div>

        {/* Pet Profile Banner */}
        <div className="card" style={{
          padding: '1.75rem', marginBottom: '1.5rem',
          background: `linear-gradient(135deg, ${pet.color}20, ${pet.color}08)`,
          border: `2px solid ${pet.color}40`, position: 'relative', overflow: 'hidden'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem', flexWrap: 'wrap' }}>
            <div style={{
              width: 72, height: 72, borderRadius: '50%',
              background: `${pet.color}30`, border: `3px solid ${pet.color}`,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: '2.4rem', boxShadow: '0 4px 12px rgba(0,0,0,0.08)'
            }}>
              {sp.emoji}
            </div>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                <h1 style={{ fontSize: '1.75rem', fontWeight: 800, margin: 0, color: 'var(--text-primary)' }}>
                  {pet.name}
                </h1>
                {pet.adopted && (
                  <span style={{
                    fontSize: '0.75rem', fontWeight: 700, padding: '0.2rem 0.6rem',
                    borderRadius: 999, background: 'hsla(270,60%,55%,0.15)', color: 'hsl(270,60%,55%)'
                  }}>🏠 Adoptado/a</span>
                )}
              </div>
              <p style={{ fontSize: '0.95rem', color: 'var(--text-secondary)', margin: '0.2rem 0 0' }}>
                {sp.label}{pet.breed && ` · ${pet.breed}`}
              </p>
            </div>
          </div>

          {/* Quick Pet Meta Grid */}
          <div style={{
            display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))',
            gap: '0.75rem', marginTop: '1.25rem', paddingTop: '1.25rem',
            borderTop: '1px solid var(--border)'
          }}>
            {pet.adopted ? (
              <>
                {pet.adoptionDate && (
                  <div>
                    <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', display: 'block' }}>Adopción</span>
                    <span style={{ fontSize: '0.88rem', fontWeight: 700 }}>{formatDate(pet.adoptionDate)}</span>
                  </div>
                )}
                {pet.estimatedBirthdate && (
                  <div>
                    <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', display: 'block' }}>Cumpleaños est.</span>
                    <span style={{ fontSize: '0.88rem', fontWeight: 700, color: 'hsl(270,60%,55%)' }}>
                      {formatDate(pet.estimatedBirthdate)} ({calcAge(pet.estimatedBirthdate)})
                    </span>
                  </div>
                )}
              </>
            ) : pet.birthdate ? (
              <div>
                <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', display: 'block' }}>Fecha de nacimiento</span>
                <span style={{ fontSize: '0.88rem', fontWeight: 700 }}>
                  {formatDate(pet.birthdate)} ({calcAge(pet.birthdate)})
                </span>
              </div>
            ) : null}
            <div>
              <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', display: 'block' }}>Registros Médicos</span>
              <span style={{ fontSize: '0.88rem', fontWeight: 700 }}>{petEvents.length} eventos</span>
            </div>
          </div>
        </div>

        {/* Antecedentes Médicos */}
        <div className="card" style={{ marginBottom: '1.5rem', padding: '1.25rem' }}>
          <h3 style={{ fontSize: '1rem', fontWeight: 800, marginBottom: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <span>🏥</span> Antecedentes de Salud
          </h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '0.5rem' }}>
            {MEDICAL_CONDITIONS.map(({ key, label, emoji }) => {
              const hasIt = !!pet.medicalHistory?.[key];
              return (
                <div key={key} style={{
                  padding: '0.6rem 0.85rem', borderRadius: 'var(--radius-sm)',
                  background: hasIt ? 'hsla(4,75%,52%,0.07)' : 'var(--surface-2)',
                  border: `1px solid ${hasIt ? 'hsla(4,75%,52%,0.25)' : 'var(--border)'}`,
                  display: 'flex', alignItems: 'center', justifyContent: 'space-between'
                }}>
                  <span style={{ fontSize: '0.85rem' }}>{emoji} {label}</span>
                  <span style={{
                    fontSize: '0.72rem', fontWeight: 700, padding: '0.1rem 0.5rem', borderRadius: 999,
                    background: hasIt ? 'hsla(4,75%,52%,0.15)' : 'hsla(0,0%,50%,0.1)',
                    color: hasIt ? 'var(--danger)' : 'var(--text-muted)'
                  }}>{hasIt ? 'Positivo' : 'Negativo'}</span>
                </div>
              );
            })}
          </div>
          {pet.notes && (
            <div style={{ marginTop: '1rem', paddingTop: '0.75rem', borderTop: '1px solid var(--border)' }}>
              <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase' }}>
                Observaciones clínicas / Notas:
              </span>
              <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', margin: '0.3rem 0 0', lineHeight: 1.5 }}>
                {pet.notes}
              </p>
            </div>
          )}
        </div>

        {/* Resumen de Tratamientos Destacados */}
        {treatmentsList.length > 0 && (
          <div className="card" style={{ marginBottom: '1.5rem', padding: '1.25rem', borderLeft: '4px solid var(--pets-500)' }}>
            <h3 style={{ fontSize: '1rem', fontWeight: 800, marginBottom: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--pets-500)' }}>
              <Syringe size={18} /> Tratamientos Activos e Históricos ({treatmentsList.length})
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {treatmentsList.map(tr => (
                <div key={tr.id} style={{ padding: '0.85rem', borderRadius: 'var(--radius-sm)', background: 'var(--surface-2)', border: '1px solid var(--border)' }}>
                  <div style={{ fontWeight: 700, fontSize: '0.92rem', color: 'var(--text-primary)' }}>
                    {tr.treatmentName || 'Tratamiento Médico'}
                  </div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>
                    📅 {formatDate(tr.treatmentStart || tr.date)}{tr.treatmentEnd ? ` hasta ${formatDate(tr.treatmentEnd)}` : ''}
                  </div>
                  {tr.treatmentNotes && (
                    <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: '0.4rem', background: 'var(--bg-card)', padding: '0.4rem 0.6rem', borderRadius: 4 }}>
                      {tr.treatmentNotes}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Full Clinical History Timeline */}
        <div className="card" style={{ padding: '1.25rem' }}>
          <h3 style={{ fontSize: '1rem', fontWeight: 800, marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <span>📋</span> Historia Clínica y Eventos Registrados
          </h3>
          {petEvents.length === 0 ? (
            <div className="empty-state" style={{ padding: '2rem' }}>
              <p className="empty-state-text">No hay eventos ni tratamientos registrados aún.</p>
            </div>
          ) : (
            <div className="event-list">
              {petEvents.map(ev => (
                <div key={ev.id} className="event-item">
                  <div className={`event-icon ${EVENT_TYPES[ev.type]?.iconClass || ''}`}>
                    {EVENT_TYPES[ev.type]?.icon || <Heart size={16} />}
                  </div>
                  <div className="event-info">
                    <div className="event-title">{EVENT_TYPES[ev.type]?.label || ev.type}</div>
                    <div className="event-desc">{eventLabel(ev)}</div>
                    <div className="event-date">{formatDate(ev.date)}</div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer info */}
        <div style={{ textAlign: 'center', marginTop: '2rem', fontSize: '0.78rem', color: 'var(--text-muted)' }}>
          Generado por Panas · Registro clínico digital para mascotas
        </div>
      </div>
    </div>
  );
}
