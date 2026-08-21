import { useState, useEffect } from 'react';
import {
  PlusCircle, Edit2, Trash2,
  Route, Wrench, Shield, FileText, X
} from 'lucide-react';
import Dialog from './Dialog';
import CustomCalendar from './CustomCalendar';

// ── localStorage helpers ──────────────────────────────────────
const LS_CARS  = 'petcar_cars';
const LS_TRIPS = 'petcar_car_trips';
const load = (key, def) => { try { return JSON.parse(localStorage.getItem(key)) ?? def; } catch { return def; } };
const save = (key, val) => localStorage.setItem(key, JSON.stringify(val));
const uid  = () => Date.now().toString(36) + Math.random().toString(36).slice(2);
const todayStr = () => new Date().toISOString().slice(0, 10);

// ── Constants ─────────────────────────────────────────────────
const FUEL_TYPES = ['Gasolina Corriente', 'Gasolina Extra', 'Diésel', 'Gas (GNV)', 'Eléctrico', 'Híbrido'];
const TIRE_POSITIONS = [
  { key: 'fl', label: 'Del. Izq.' },
  { key: 'fr', label: 'Del. Der.' },
  { key: 'rl', label: 'Tras. Izq.' },
  { key: 'rr', label: 'Tras. Der.' },
];
const TIRE_WEAR = ['Excelente', 'Bueno', 'Regular', 'Desgastado', 'Crítico'];
const TIRE_WEAR_COLORS = {
  Excelente:  'var(--success)',
  Bueno:      'var(--success)',
  Regular:    'var(--warning)',
  Desgastado: 'var(--danger)',
  Crítico:    'var(--danger)',
};

// ── Empty factories ───────────────────────────────────────────
const emptyTire = () => ({ brand: '', installDate: '', installKm: '', wear: 'Bueno' });

const emptyCar = () => ({
  id: uid(),
  make: '', model: '', year: '', color: '',
  fuelType: 'Gasolina Corriente',
  purchaseDate: '', purchaseKm: '', currentKm: '',
  tires: { fl: emptyTire(), fr: emptyTire(), rl: emptyTire(), rr: emptyTire() },
  lastOilChangeKm: '', oilChangeIntervalKm: '5000', lastOilChangeDate: '',
  taxExpiry: '', soatExpiry: '', technoExpiry: '',
  notes: '',
});

const emptyTrip = (carId = '') => ({
  id: uid(), carId,
  date: todayStr(),
  distanceKm: '', fuelLiters: '', notes: '',
});

// ── Helpers ───────────────────────────────────────────────────
const formatDate  = (s) => { if (!s) return '—'; const [y, m, d] = s.split('-'); return `${d}/${m}/${y}`; };
const daysUntil   = (s) => { if (!s) return null; return Math.ceil((new Date(s) - new Date()) / 86400000); };
const monthsUntil = (s) => { const d = daysUntil(s); return d !== null ? Math.floor(d / 30) : null; };

const expiryLevel = (dateStr) => {
  const months = monthsUntil(dateStr);
  if (months === null)  return null;
  if (months < 0)       return 'expired';
  if (months <= 1)      return 'critical';
  if (months <= 3)      return 'warning';
  return 'ok';
};

const expiryBadge = (level) => {
  const map = {
    expired:  { cls: 'badge-danger',  text: '¡VENCIDO!' },
    critical: { cls: 'badge-danger',  text: 'Crítico' },
    warning:  { cls: 'badge-warning', text: 'Próximo a vencer' },
  };
  return map[level] || null;
};

const carTitle = (car) =>
  [car.year, car.make, car.model].filter(Boolean).join(' ') || 'Vehículo sin nombre';

const oilProgressClass = (pct) => {
  if (pct === null) return 'progress-ok';
  if (pct > 50)     return 'progress-ok';
  if (pct > 20)     return 'progress-warn';
  return 'progress-danger';
};

// ================================================================
// CarForm — top-level to avoid unmount on every parent state change
// ================================================================
function CarForm({ data, onChange }) {
  if (!data) return null;

  const set = (k, v) => onChange({ ...data, [k]: v });
  const setTire = (pos, k, v) =>
    onChange({ ...data, tires: { ...data.tires, [pos]: { ...data.tires[pos], [k]: v } } });

  return (
    <>
      <div style={{ fontWeight: 700, fontSize: '0.85rem', color: 'var(--cars-400)', marginBottom: '0.5rem' }}>
        Información del Vehículo
      </div>
      <div className="form-row">
        <div className="form-group">
          <label className="form-label">Marca</label>
          <input className="form-input cars" value={data.make} onChange={e => set('make', e.target.value)} placeholder="ej. Toyota" />
        </div>
        <div className="form-group">
          <label className="form-label">Modelo</label>
          <input className="form-input cars" value={data.model} onChange={e => set('model', e.target.value)} placeholder="ej. Corolla" />
        </div>
      </div>
      <div className="form-row">
        <div className="form-group">
          <label className="form-label">Año</label>
          <input className="form-input cars" type="number" value={data.year} onChange={e => set('year', e.target.value)} placeholder="2020" />
        </div>
        <div className="form-group">
          <label className="form-label">Color</label>
          <input className="form-input cars" value={data.color} onChange={e => set('color', e.target.value)} placeholder="Blanco, Rojo..." />
        </div>
      </div>
      <div className="form-group">
        <label className="form-label">Tipo de combustible</label>
        <select className="form-select cars" value={data.fuelType} onChange={e => set('fuelType', e.target.value)}>
          {FUEL_TYPES.map(f => <option key={f} value={f}>{f}</option>)}
        </select>
      </div>
      <div className="form-row">
        <div className="form-group">
          <label className="form-label">Fecha de compra</label>
          <input className="form-input cars" type="date" value={data.purchaseDate} onChange={e => set('purchaseDate', e.target.value)} />
        </div>
        <div className="form-group">
          <label className="form-label">KM al comprar</label>
          <input className="form-input cars" type="number" value={data.purchaseKm} onChange={e => set('purchaseKm', e.target.value)} placeholder="0" />
        </div>
      </div>
      <div className="form-group">
        <label className="form-label">KM actual (odómetro)</label>
        <input className="form-input cars" type="number" value={data.currentKm} onChange={e => set('currentKm', e.target.value)} placeholder="45000" />
      </div>

      <div className="divider" />

      <div style={{ fontWeight: 700, fontSize: '0.85rem', color: 'var(--cars-400)', marginBottom: '0.5rem' }}>
        Cambio de Aceite
      </div>
      <div className="form-row">
        <div className="form-group">
          <label className="form-label">Último cambio (fecha)</label>
          <input className="form-input cars" type="date" value={data.lastOilChangeDate} onChange={e => set('lastOilChangeDate', e.target.value)} />
        </div>
        <div className="form-group">
          <label className="form-label">Último cambio (KM)</label>
          <input className="form-input cars" type="number" value={data.lastOilChangeKm} onChange={e => set('lastOilChangeKm', e.target.value)} placeholder="40000" />
        </div>
      </div>
      <div className="form-group">
        <label className="form-label">Intervalo cambio aceite (KM)</label>
        <input className="form-input cars" type="number" value={data.oilChangeIntervalKm} onChange={e => set('oilChangeIntervalKm', e.target.value)} placeholder="5000" />
      </div>

      <div className="divider" />

      <div style={{ fontWeight: 700, fontSize: '0.85rem', color: 'var(--cars-400)', marginBottom: '0.5rem' }}>
        Vencimientos
      </div>
      <div className="form-row">
        <div className="form-group">
          <label className="form-label">🧾 Impuesto vehicular</label>
          <input className="form-input cars" type="date" value={data.taxExpiry} onChange={e => set('taxExpiry', e.target.value)} />
        </div>
        <div className="form-group">
          <label className="form-label">🛡️ SOAT</label>
          <input className="form-input cars" type="date" value={data.soatExpiry} onChange={e => set('soatExpiry', e.target.value)} />
        </div>
      </div>
      <div className="form-group">
        <label className="form-label">🔧 Tecnomecánica / Revisión</label>
        <input className="form-input cars" type="date" value={data.technoExpiry} onChange={e => set('technoExpiry', e.target.value)} />
      </div>

      <div className="divider" />

      <div style={{ fontWeight: 700, fontSize: '0.85rem', color: 'var(--cars-400)', marginBottom: '0.75rem' }}>
        Estado de Llantas
      </div>
      <div className="tire-grid">
        {TIRE_POSITIONS.map(({ key: pos, label }) => (
          <div key={pos} className="tire-slot">
            <div className="tire-label">{label}</div>
            <div className="form-group" style={{ marginBottom: '0.4rem' }}>
              <input
                className="form-input cars"
                style={{ fontSize: '0.78rem', padding: '0.4rem 0.6rem' }}
                value={data.tires[pos].brand}
                onChange={e => setTire(pos, 'brand', e.target.value)}
                placeholder="Marca"
              />
            </div>
            <div className="form-group" style={{ marginBottom: '0.4rem' }}>
              <input
                className="form-input cars"
                type="date"
                style={{ fontSize: '0.78rem', padding: '0.4rem 0.6rem' }}
                value={data.tires[pos].installDate}
                onChange={e => setTire(pos, 'installDate', e.target.value)}
              />
            </div>
            <div className="form-group" style={{ marginBottom: '0.4rem' }}>
              <input
                className="form-input cars"
                type="number"
                style={{ fontSize: '0.78rem', padding: '0.4rem 0.6rem' }}
                value={data.tires[pos].installKm}
                onChange={e => setTire(pos, 'installKm', e.target.value)}
                placeholder="KM instalación"
              />
            </div>
            <select
              className="form-select cars"
              style={{ fontSize: '0.78rem', padding: '0.4rem 0.6rem' }}
              value={data.tires[pos].wear}
              onChange={e => setTire(pos, 'wear', e.target.value)}
            >
              {TIRE_WEAR.map(w => <option key={w} value={w}>{w}</option>)}
            </select>
          </div>
        ))}
      </div>

      <div className="divider" />
      <div className="form-group">
        <label className="form-label">Notas</label>
        <textarea className="form-textarea" value={data.notes} onChange={e => set('notes', e.target.value)} placeholder="Observaciones..." />
      </div>
    </>
  );
}

// ================================================================
// TripForm — top-level to avoid unmount on every parent state change
// ================================================================
function TripForm({ data, onChange }) {
  if (!data) return null;

  const set = (k, v) => onChange({ ...data, [k]: v });

  return (
    <>
      <div className="form-group">
        <label className="form-label">Fecha del viaje</label>
        <input className="form-input cars" type="date" value={data.date} onChange={e => set('date', e.target.value)} />
      </div>
      <div className="form-row">
        <div className="form-group">
          <label className="form-label">Distancia (KM)</label>
          <input className="form-input cars" type="number" value={data.distanceKm} onChange={e => set('distanceKm', e.target.value)} placeholder="150" />
        </div>
        <div className="form-group">
          <label className="form-label">Combustible (litros)</label>
          <input className="form-input cars" type="number" value={data.fuelLiters} onChange={e => set('fuelLiters', e.target.value)} placeholder="12.5" />
        </div>
      </div>
      <div className="form-group">
        <label className="form-label">Notas del viaje</label>
        <textarea className="form-textarea" value={data.notes} onChange={e => set('notes', e.target.value)} placeholder="Destino, propósito del viaje..." />
      </div>
    </>
  );
}

// ================================================================
// Main CarsTracker component
// ================================================================
export default function CarsTracker() {
  const [cars,  setCars]  = useState(() => load(LS_CARS,  []));
  const [trips, setTrips] = useState(() => load(LS_TRIPS, []));

  const [activeCarId, setActiveCarId] = useState(null);
  const [activeTab,   setActiveTab]   = useState('overview');

  const [carDialogOpen,  setCarDialogOpen]  = useState(false);
  const [carDialogData,  setCarDialogData]  = useState(null);
  const [tripDialogOpen, setTripDialogOpen] = useState(false);
  const [tripDialogData, setTripDialogData] = useState(null);
  const [dayDialog,      setDayDialog]      = useState({ open: false, date: '', trips: [] });
  const [deleteConfirm,  setDeleteConfirm]  = useState({ open: false, carId: null });

  useEffect(() => save(LS_CARS,  cars),  [cars]);
  useEffect(() => save(LS_TRIPS, trips), [trips]);

  const activeCar  = cars.find(c => c.id === activeCarId);
  const carTrips   = trips.filter(t => t.carId === activeCarId);

  const calEvents = [
    ...carTrips.map(t => ({ date: t.date, type: 'trip' })),
    ...(activeCar?.lastOilChangeDate ? [{ date: activeCar.lastOilChangeDate, type: 'oil' }] : []),
  ];

  // ── Computed stats ────────────────────────────────────────────
  const computeStats = (car) => {
    const ts = trips.filter(t => t.carId === car.id);
    const totalKm   = ts.reduce((s, t) => s + (parseFloat(t.distanceKm) || 0), 0);
    const totalFuel = ts.reduce((s, t) => s + (parseFloat(t.fuelLiters) || 0), 0);
    const avgConsump = totalKm > 0 && totalFuel > 0 ? (totalFuel / totalKm * 100).toFixed(1) : null;

    const curKm  = parseFloat(car.currentKm) || 0;
    const oilKm  = parseFloat(car.lastOilChangeKm) || 0;
    const oilInt = parseFloat(car.oilChangeIntervalKm) || 5000;
    const kmToOil = oilKm > 0 ? (oilKm + oilInt) - curKm : null;
    const oilPct  = kmToOil !== null ? Math.max(0, Math.min(100, (kmToOil / oilInt) * 100)) : null;

    return { totalKm, totalFuel, avgConsump, kmToOil, oilPct };
  };

  // ── Global expiry alerts ──────────────────────────────────────
  const alerts = [];
  cars.forEach(car => {
    [
      { key: 'taxExpiry',    label: 'Impuesto Vehicular', icon: <FileText size={16} /> },
      { key: 'soatExpiry',   label: 'SOAT',               icon: <Shield size={16} /> },
      { key: 'technoExpiry', label: 'Tecnomecánica',      icon: <Wrench size={16} /> },
    ].forEach(({ key, label, icon }) => {
      const level = expiryLevel(car[key]);
      if (level && level !== 'ok') alerts.push({ car, key, label, icon, level, date: car[key] });
    });
  });

  // ── Car CRUD ──────────────────────────────────────────────────
  const openNewCar  = () => { setCarDialogData(emptyCar()); setCarDialogOpen(true); };
  const openEditCar = (car) => { setCarDialogData(JSON.parse(JSON.stringify(car))); setCarDialogOpen(true); };
  const closeCarDialog = () => { setCarDialogOpen(false); setCarDialogData(null); };

  const saveCar = () => {
    const d = carDialogData;
    if (!d?.make?.trim() && !d?.model?.trim()) return;
    setCars(prev => {
      const idx = prev.findIndex(c => c.id === d.id);
      if (idx >= 0) { const n = [...prev]; n[idx] = d; return n; }
      return [...prev, d];
    });
    setActiveCarId(d.id);
    closeCarDialog();
  };

  const deleteCar = (id) => {
    setCars(prev => prev.filter(c => c.id !== id));
    setTrips(prev => prev.filter(t => t.carId !== id));
    if (activeCarId === id) setActiveCarId(null);
    setDeleteConfirm({ open: false, carId: null });
  };

  // ── Trip CRUD ─────────────────────────────────────────────────
  const openNewTrip = () => { setTripDialogData(emptyTrip(activeCarId)); setTripDialogOpen(true); };
  const closeTripDialog = () => { setTripDialogOpen(false); setTripDialogData(null); };

  const saveTrip = () => {
    const d = tripDialogData;
    if (!d?.date || !d?.distanceKm) return;
    const dist = parseFloat(d.distanceKm) || 0;
    if (dist > 0) {
      setCars(prev => prev.map(c => {
        if (c.id !== d.carId) return c;
        return { ...c, currentKm: String((parseFloat(c.currentKm) || 0) + dist) };
      }));
    }
    setTrips(prev => {
      const idx = prev.findIndex(t => t.id === d.id);
      if (idx >= 0) { const n = [...prev]; n[idx] = d; return n; }
      return [...prev, d];
    });
    closeTripDialog();
  };

  const deleteTrip = (id) => setTrips(prev => prev.filter(t => t.id !== id));

  // ── Render ────────────────────────────────────────────────────
  return (
    <div>
      {/* Global alerts */}
      {alerts.map((a, i) => {
        const d = daysUntil(a.date);
        return (
          <div key={i} className={`alert-banner ${a.level === 'expired' || a.level === 'critical' ? 'alert-banner-danger' : 'alert-banner-warning'}`}>
            <div style={{ flexShrink: 0, marginTop: 2 }}>{a.icon}</div>
            <div>
              <strong>{carTitle(a.car)}</strong> — <strong>{a.label}</strong>:{' '}
              {a.level === 'expired' ? '¡VENCIDO!' :
               d === 0 ? '¡Vence HOY!' :
               d > 0 ? `Vence en ${d} días (${formatDate(a.date)})` :
               `Venció hace ${Math.abs(d)} días`}
            </div>
          </div>
        );
      })}

      {/* Header */}
      <div className="section-header">
        <div>
          <h1 className="section-title" style={{ color: 'var(--cars-400)' }}>🚗 Mis Vehículos</h1>
          <p className="section-subtitle">Mantenimiento, viajes, combustible y vencimientos</p>
        </div>
        <button className="btn btn-primary-cars" onClick={openNewCar} id="btn-add-car">
          <PlusCircle size={16} /> Nuevo Vehículo
        </button>
      </div>

      {/* Car cards */}
      {cars.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">🚗</div>
          <p className="empty-state-text">Aún no tienes vehículos registrados.</p>
          <button className="btn btn-primary-cars" onClick={openNewCar}>
            <PlusCircle size={16} /> Agregar primer vehículo
          </button>
        </div>
      ) : (
        <div className="cars-grid" style={{ marginBottom: '2rem' }}>
          {cars.map(car => {
            const { _totalKm, kmToOil, oilPct } = computeStats(car);
            const taxLevel  = expiryLevel(car.taxExpiry);
            const soatLevel = expiryLevel(car.soatExpiry);

            return (
              <div
                key={car.id}
                className={`car-card ${activeCarId === car.id ? 'active' : ''}`}
                onClick={() => setActiveCarId(activeCarId === car.id ? null : car.id)}
                id={`car-card-${car.id}`}
              >
                <div className="flex items-center justify-between mb-2">
                  <div style={{
                    width: 40, height: 40, borderRadius: '10px',
                    background: 'hsla(208,80%,50%,0.10)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.3rem',
                  }}>🚗</div>
                  <div className="flex gap-2" onClick={e => e.stopPropagation()}>
                    <button className="btn-icon" onClick={() => openEditCar(car)} aria-label="Editar"><Edit2 size={13} /></button>
                    <button
                      className="btn-icon"
                      style={{ color: 'var(--danger)' }}
                      onClick={() => setDeleteConfirm({ open: true, carId: car.id })}
                      aria-label="Eliminar"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                </div>
                <div className="pet-name">{carTitle(car)}</div>
                <div className="pet-meta">{car.fuelType}</div>
                <div className="pet-meta">
                  KM actual: <strong>{car.currentKm ? Number(car.currentKm).toLocaleString() : '—'}</strong>
                </div>
                <div className="flex gap-1 mt-2" style={{ flexWrap: 'wrap' }}>
                  {taxLevel  && taxLevel  !== 'ok' && <span className={`badge ${expiryBadge(taxLevel)?.cls}`}>Impuesto</span>}
                  {soatLevel && soatLevel !== 'ok' && <span className={`badge ${expiryBadge(soatLevel)?.cls}`}>SOAT</span>}
                  {kmToOil !== null && kmToOil <= 500 && <span className="badge badge-warning">Aceite</span>}
                </div>
                {oilPct !== null && (
                  <div style={{ marginTop: '0.75rem' }}>
                    <div className="flex justify-between text-xs text-muted mb-1">
                      <span>Aceite</span>
                      <span>{kmToOil !== null ? `${Math.max(0, Math.round(kmToOil)).toLocaleString()} KM restantes` : ''}</span>
                    </div>
                    <div className="progress-wrap">
                      <div className={`progress-fill ${oilProgressClass(oilPct)}`} style={{ width: `${oilPct}%` }} />
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Active car detail */}
      {activeCar && (() => {
        const { totalKm, totalFuel, avgConsump, kmToOil, oilPct } = computeStats(activeCar);

        return (
          <div className="card card-cars">
            <div className="flex items-center justify-between" style={{ marginBottom: '1.25rem', flexWrap: 'wrap', gap: '0.75rem' }}>
              <div className="flex items-center gap-3">
                <div style={{ fontSize: '1.75rem' }}>🚗</div>
                <div>
                  <div className="font-bold">{carTitle(activeCar)}</div>
                  <div className="text-xs text-muted">{activeCar.fuelType} · {activeCar.color}</div>
                </div>
              </div>
              <div className="module-tabs">
                {['overview', 'trips', 'tires', 'expirations', 'calendar'].map(tab => (
                  <button
                    key={tab}
                    className={`module-tab ${activeTab === tab ? 'active-cars' : ''}`}
                    onClick={() => setActiveTab(tab)}
                  >
                    {{ overview: 'Resumen', trips: 'Viajes', tires: 'Llantas', expirations: 'Vencimientos', calendar: 'Calendario' }[tab]}
                  </button>
                ))}
              </div>
            </div>

            {/* Overview */}
            {activeTab === 'overview' && (
              <>
                <div className="stats-grid" style={{ marginBottom: '1.5rem' }}>
                  <div className="stat-card">
                    <div className="stat-value" style={{ color: 'var(--cars-400)' }}>
                      {activeCar.currentKm ? Number(activeCar.currentKm).toLocaleString() : '—'}
                    </div>
                    <div className="stat-label">KM Actual</div>
                  </div>
                  <div className="stat-card">
                    <div className="stat-value" style={{ color: 'var(--success)' }}>{totalKm.toLocaleString()}</div>
                    <div className="stat-label">KM Registrados</div>
                  </div>
                  <div className="stat-card">
                    <div className="stat-value" style={{ color: 'var(--warning)' }}>{totalFuel.toFixed(1)}L</div>
                    <div className="stat-label">Combustible Total</div>
                  </div>
                  <div className="stat-card">
                    <div className="stat-value" style={{ color: 'var(--info)' }}>{avgConsump ? `${avgConsump}L` : '—'}</div>
                    <div className="stat-label">Consumo /100km</div>
                  </div>
                </div>

                <div className="card" style={{ marginBottom: '1rem' }}>
                  <div className="flex items-center gap-2 mb-2">
                    <Wrench size={16} style={{ color: 'var(--warning)' }} />
                    <span className="font-semibold text-sm">Cambio de Aceite</span>
                  </div>
                  {activeCar.lastOilChangeKm ? (
                    <>
                      <div className="flex justify-between text-sm" style={{ marginBottom: '0.4rem' }}>
                        <span className="text-muted">
                          Último: {formatDate(activeCar.lastOilChangeDate)} · KM {Number(activeCar.lastOilChangeKm).toLocaleString()}
                        </span>
                        <span style={{ fontWeight: 700, color: kmToOil <= 0 ? 'var(--danger)' : kmToOil <= 500 ? 'var(--warning)' : 'var(--success)' }}>
                          {kmToOil <= 0 ? '¡CAMBIO REQUERIDO!' : `${Math.round(kmToOil).toLocaleString()} KM restantes`}
                        </span>
                      </div>
                      <div className="progress-wrap">
                        <div className={`progress-fill ${oilProgressClass(oilPct)}`} style={{ width: `${oilPct}%` }} />
                      </div>
                    </>
                  ) : (
                    <p className="text-muted text-sm">Sin datos de aceite. Edita el vehículo para agregarlos.</p>
                  )}
                </div>

                <div className="flex items-center justify-between mb-2">
                  <span className="font-semibold text-sm">Viajes recientes</span>
                  <button className="btn btn-primary-cars btn-sm" onClick={openNewTrip} id="btn-add-trip">
                    <PlusCircle size={13} /> Registrar viaje
                  </button>
                </div>
                {carTrips.length === 0 ? (
                  <div className="empty-state" style={{ padding: '1.5rem' }}>
                    <p className="empty-state-text">Sin viajes registrados.</p>
                  </div>
                ) : (
                  <div className="event-list">
                    {[...carTrips].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 8).map(t => (
                      <div key={t.id} className="event-item">
                        <div className="event-icon event-icon-trip"><Route size={14} /></div>
                        <div className="event-info">
                          <div className="event-title">{Number(t.distanceKm).toLocaleString()} KM</div>
                          <div className="event-desc">
                            {t.fuelLiters ? `${t.fuelLiters}L combustible` : 'Sin combustible registrado'}
                            {t.notes && ` · ${t.notes}`}
                          </div>
                          <div className="event-date">{formatDate(t.date)}</div>
                        </div>
                        <button className="btn-icon" style={{ color: 'var(--danger)' }} onClick={() => deleteTrip(t.id)} aria-label="Eliminar">
                          <X size={13} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </>
            )}

            {/* Trips */}
            {activeTab === 'trips' && (
              <>
                <div className="flex justify-between items-center mb-3">
                  <span className="font-semibold">Todos los viajes ({carTrips.length})</span>
                  <button className="btn btn-primary-cars btn-sm" onClick={openNewTrip} id="btn-add-trip-2">
                    <PlusCircle size={13} /> Registrar
                  </button>
                </div>
                {carTrips.length === 0 ? (
                  <div className="empty-state">
                    <div className="empty-state-icon">🗺️</div>
                    <p className="empty-state-text">¡Registra tu primer recorrido!</p>
                  </div>
                ) : (
                  <div className="event-list">
                    {[...carTrips].sort((a, b) => b.date.localeCompare(a.date)).map(t => (
                      <div key={t.id} className="event-item">
                        <div className="event-icon event-icon-trip"><Route size={14} /></div>
                        <div className="event-info">
                          <div className="event-title">{Number(t.distanceKm).toLocaleString()} KM</div>
                          <div className="event-desc">
                            {t.fuelLiters ? `⛽ ${t.fuelLiters}L` : ''}
                            {t.fuelLiters && t.distanceKm ? ` · ${(t.fuelLiters / t.distanceKm * 100).toFixed(1)}L/100km` : ''}
                            {t.notes ? ` · ${t.notes}` : ''}
                          </div>
                          <div className="event-date">{formatDate(t.date)}</div>
                        </div>
                        <button className="btn-icon" style={{ color: 'var(--danger)' }} onClick={() => deleteTrip(t.id)} aria-label="Eliminar">
                          <X size={13} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </>
            )}

            {/* Tires */}
            {activeTab === 'tires' && (
              <>
                <p className="text-muted text-sm" style={{ marginBottom: '0.75rem' }}>
                  Estado actual de llantas. Para actualizar, edita el vehículo.
                </p>
                <div className="tire-grid">
                  {TIRE_POSITIONS.map(({ key: pos, label }) => {
                    const tire = activeCar.tires?.[pos];
                    const curKm = parseFloat(activeCar.currentKm) || 0;
                    const instKm = parseFloat(tire?.installKm) || 0;
                    const kmOnTire = instKm > 0 ? curKm - instKm : null;

                    return (
                      <div key={pos} className="tire-slot">
                        <div className="tire-label">{label}</div>
                        <div style={{ fontSize: '1.5rem', textAlign: 'center', margin: '0.4rem 0' }}>🛞</div>
                        <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', marginBottom: '0.25rem' }}>
                          {tire?.brand || '—'}
                        </div>
                        <div style={{ fontSize: '0.75rem', fontWeight: 700, color: tire?.wear ? TIRE_WEAR_COLORS[tire.wear] : 'var(--text-muted)' }}>
                          {tire?.wear || '—'}
                        </div>
                        {tire?.installDate && <div className="text-xs text-muted" style={{ marginTop: '0.2rem' }}>Desde: {formatDate(tire.installDate)}</div>}
                        {kmOnTire !== null && <div className="text-xs text-muted">{kmOnTire.toLocaleString()} KM</div>}
                      </div>
                    );
                  })}
                </div>
              </>
            )}

            {/* Expirations */}
            {activeTab === 'expirations' && (
              <>
                {[
                  { key: 'taxExpiry',    label: 'Impuesto Vehicular', icon: '🧾', desc: 'Alerta 3 meses antes del vencimiento' },
                  { key: 'soatExpiry',   label: 'SOAT',               icon: '🛡️', desc: 'Seguro obligatorio de accidentes de tránsito' },
                  { key: 'technoExpiry', label: 'Tecnomecánica',      icon: '🔧', desc: 'Revisión técnico-mecánica del vehículo' },
                ].map(({ key, label, icon, desc }) => {
                  const dateVal = activeCar[key];
                  const level = expiryLevel(dateVal);
                  const days = daysUntil(dateVal);
                  const badge = expiryBadge(level);
                  return (
                    <div key={key} className="event-item" style={{ marginBottom: '0.5rem', alignItems: 'center' }}>
                      <div style={{ fontSize: '1.5rem', flexShrink: 0 }}>{icon}</div>
                      <div className="event-info">
                        <div className="event-title flex items-center gap-2">
                          {label}
                          {badge && <span className={`badge ${badge.cls}`}>{badge.text}</span>}
                          {level === 'ok' && dateVal && <span className="badge badge-success">✓ Al día</span>}
                        </div>
                        <div className="event-desc">{desc}</div>
                        {dateVal ? (
                          <div className="event-date">
                            Vence: {formatDate(dateVal)}
                            {days !== null && ` (${days >= 0 ? `en ${days} días` : `hace ${Math.abs(days)} días`})`}
                          </div>
                        ) : (
                          <div className="event-date" style={{ color: 'var(--warning)' }}>Sin fecha registrada</div>
                        )}
                      </div>
                    </div>
                  );
                })}
                <p className="text-xs text-muted mt-3" style={{ textAlign: 'center' }}>
                  Edita el vehículo para actualizar las fechas de vencimiento.
                </p>
              </>
            )}

            {/* Calendar */}
            {activeTab === 'calendar' && (
              <>
                <CustomCalendar
                  events={calEvents}
                  accent="cars"
                  onDayClick={(date) => {
                    const dayTrips = carTrips.filter(t => t.date === date);
                    setDayDialog({ open: true, date, trips: dayTrips });
                  }}
                />
                <div style={{ marginTop: '0.875rem', display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
                  <div className="flex items-center gap-1 text-xs text-muted"><div className="day-dot dot-trip" style={{ width: 8, height: 8 }} />Viaje</div>
                  <div className="flex items-center gap-1 text-xs text-muted"><div className="day-dot dot-oil" style={{ width: 8, height: 8 }} />Cambio aceite</div>
                </div>
              </>
            )}
          </div>
        );
      })()}

      {/* ── Dialogs ── */}

      <Dialog
        open={carDialogOpen}
        onClose={closeCarDialog}
        title={cars.some(c => c.id === carDialogData?.id) ? 'Editar Vehículo' : 'Nuevo Vehículo'}
        accent="cars"
        footer={
          <>
            <button className="btn btn-ghost" onClick={closeCarDialog}>Cancelar</button>
            <button className="btn btn-primary-cars" onClick={saveCar} id="btn-save-car">Guardar</button>
          </>
        }
      >
        <CarForm data={carDialogData} onChange={setCarDialogData} />
      </Dialog>

      <Dialog
        open={tripDialogOpen}
        onClose={closeTripDialog}
        title="Registrar Viaje"
        accent="cars"
        footer={
          <>
            <button className="btn btn-ghost" onClick={closeTripDialog}>Cancelar</button>
            <button className="btn btn-primary-cars" onClick={saveTrip} id="btn-save-trip">Guardar</button>
          </>
        }
      >
        <TripForm data={tripDialogData} onChange={setTripDialogData} />
      </Dialog>

      <Dialog
        open={dayDialog.open}
        onClose={() => setDayDialog({ open: false, date: '', trips: [] })}
        title={`Viajes — ${formatDate(dayDialog.date)}`}
        accent="cars"
      >
        <div className="event-list">
          {dayDialog.trips.length === 0
            ? <p className="text-muted text-sm">No hay viajes en esta fecha.</p>
            : dayDialog.trips.map(t => (
              <div key={t.id} className="event-item">
                <div className="event-icon event-icon-trip"><Route size={14} /></div>
                <div className="event-info">
                  <div className="event-title">{Number(t.distanceKm).toLocaleString()} KM</div>
                  <div className="event-desc">
                    {t.fuelLiters ? `⛽ ${t.fuelLiters}L` : ''}
                    {t.notes ? ` · ${t.notes}` : ''}
                  </div>
                </div>
              </div>
            ))
          }
        </div>
      </Dialog>

      <Dialog
        open={deleteConfirm.open}
        onClose={() => setDeleteConfirm({ open: false, carId: null })}
        title="Eliminar vehículo"
        accent="cars"
        footer={
          <>
            <button className="btn btn-ghost" onClick={() => setDeleteConfirm({ open: false, carId: null })}>Cancelar</button>
            <button className="btn btn-danger" onClick={() => deleteCar(deleteConfirm.carId)} id="btn-confirm-delete-car">
              Sí, eliminar
            </button>
          </>
        }
      >
        <p className="text-secondary">
          ¿Eliminar este vehículo y todos sus viajes? Esta acción no se puede deshacer.
        </p>
      </Dialog>
    </div>
  );
}
