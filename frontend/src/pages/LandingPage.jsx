import { Link } from 'react-router-dom';
import { PawPrint, Heart, Calendar, Bell, Users, Shield, Star, ArrowRight, Check } from 'lucide-react';

const FEATURES = [
  { icon: <PawPrint size={22}/>, title: 'Perfil de tu mascota', desc: 'Registra toda la información de tu compañero: raza, edad, peso y más.' },
  { icon: <Heart size={22}/>, title: 'Historial de salud', desc: 'Enfermedades, tratamientos y visitas al veterinario en un solo lugar.' },
  { icon: <Calendar size={22}/>, title: 'Calendario de eventos', desc: 'Visualiza por mes todos los eventos: comida, medicamentos y más.' },
  { icon: <Bell size={22}/>, title: 'Recordatorios', desc: 'Nunca olvides la próxima dosis de anti-garrapatas o desparasitante.' },
  { icon: <Users size={22}/>, title: 'Comparte con familia', desc: 'Invita a otros usuarios para que colaboren en el cuidado de tu mascota.' },
  { icon: <Shield size={22}/>, title: 'Datos seguros', desc: 'Tu información sincronizada en la nube, siempre accesible y protegida.' },
];

const PLANS = [
  {
    name: 'Gratis',
    price: '$0',
    period: 'para siempre',
    color: 'var(--text-secondary)',
    features: ['1 mascota', 'Historial 30 días', 'Funciones básicas'],
    cta: 'Comenzar gratis',
    ctaTo: '/registro',
    highlighted: false,
  },
  {
    name: 'Pro',
    price: '$2.000',
    period: 'COP / mes',
    color: 'var(--pets-500)',
    features: ['Mascotas ilimitadas', 'Historial 1 año', 'Compartir hasta 5 usuarios', 'Fotos (1 GB)', 'Exportar PDF', 'Recordatorios push'],
    cta: 'Comenzar Pro',
    ctaTo: '/registro?plan=pro',
    highlighted: true,
  },
  {
    name: 'IA',
    price: '$10.000',
    period: 'COP / mes',
    color: 'hsl(208, 80%, 50%)',
    features: ['Todo lo del Plan Pro', 'OCR de facturas', 'Agente IA de salud', 'Resumen mensual inteligente', 'Fotos (5 GB)', 'Compartir hasta 10 usuarios'],
    cta: 'Comenzar con IA',
    ctaTo: '/registro?plan=ai',
    highlighted: false,
  },
];

export default function LandingPage() {
  return (
    <div className="landing">
      {/* ── Nav ── */}
      <nav className="landing-nav">
        <div className="landing-nav-inner">
          <Link to="/" className="app-logo">
            <PawPrint size={22} style={{ color: 'var(--pets-500)' }} />
            <span style={{ color: 'var(--pets-500)', fontWeight: 800 }}>Panas</span>
          </Link>
          <div className="landing-nav-links">
            <Link to="/precios" className="landing-nav-link">Precios</Link>
            <Link to="/login" className="btn btn-ghost btn-sm">Iniciar sesión</Link>
            <Link to="/registro" className="btn btn-primary-pets btn-sm">Comenzar gratis</Link>
          </div>
        </div>
      </nav>

      {/* ── Hero ── */}
      <section className="hero">
        <div className="hero-inner">
          <div className="hero-badge">
            <Star size={12} /> Calendario para tu mascota
          </div>
          <h1 className="hero-title">
            El cuidado de tu<br />
            <span style={{ color: 'var(--pets-500)' }}>mascota, organizado</span>
          </h1>
          <p className="hero-subtitle">
            Panas te ayuda a llevar el historial de salud, alimentación y tratamientos
            de tus mascotas en un solo lugar. Comparte el cuidado con tu familia.
          </p>
          <div className="hero-ctas">
            <Link to="/registro" className="btn btn-primary-pets" style={{ padding: '0.75rem 2rem', fontSize: '1rem' }}>
              Comenzar gratis <ArrowRight size={16} />
            </Link>
            <Link to="/precios" className="btn btn-ghost" style={{ padding: '0.75rem 1.5rem', fontSize: '1rem' }}>
              Ver planes
            </Link>
          </div>
          <p className="hero-note">Sin tarjeta de crédito · Gratis para siempre en el plan básico</p>
        </div>

        {/* Hero visual */}
        <div className="hero-visual">
          <div className="hero-card">
            <div className="hero-card-header">
              <div style={{ display:'flex', alignItems:'center', gap:'0.75rem' }}>
                <div style={{
                  width:44, height:44, borderRadius:'50%',
                  background:'hsla(38,95%,50%,0.15)',
                  border:'2px solid var(--pets-500)',
                  display:'flex', alignItems:'center', justifyContent:'center', fontSize:'1.4rem'
                }}>🐶</div>
                <div>
                  <div style={{ fontWeight:700 }}>Paris</div>
                  <div style={{ fontSize:'0.78rem', color:'var(--text-muted)' }}>Perro · French Poodle · 6 años</div>
                </div>
              </div>
              <span className="badge badge-success">✓ Al día</span>
            </div>
            <div style={{ display:'flex', flexDirection:'column', gap:'0.5rem', marginTop:'0.75rem' }}>
              {[
                { emoji:'🍗', label:'Comida', value:'Royal Canin · 3kg · 09/08/2026', color:'var(--success)' },
                { emoji:'🐛', label:'Anti-garrapatas', value:'Próxima dosis en 12 días', color:'var(--warning)' },
                { emoji:'💊', label:'Desparasitante', value:'Bravecto · 01/08/2026', color:'var(--pets-500)' },
              ].map((item, i) => (
                <div key={i} style={{
                  display:'flex', alignItems:'center', gap:'0.6rem',
                  background:'hsl(40,30%,97%)', border:'1px solid var(--border)',
                  borderRadius:'var(--radius-md)', padding:'0.6rem 0.875rem'
                }}>
                  <span style={{ fontSize:'1.1rem' }}>{item.emoji}</span>
                  <div style={{ flex:1 }}>
                    <div style={{ fontSize:'0.78rem', fontWeight:700, color:item.color }}>{item.label}</div>
                    <div style={{ fontSize:'0.72rem', color:'var(--text-muted)' }}>{item.value}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── Features ── */}
      <section className="section" style={{ background:'white' }}>
        <div className="section-inner">
          <div className="section-label">Funcionalidades</div>
          <h2 className="section-heading">Todo lo que necesitas para cuidar a tu pana</h2>
          <div className="features-grid">
            {FEATURES.map((f, i) => (
              <div key={i} className="feature-card">
                <div className="feature-icon">{f.icon}</div>
                <h3 className="feature-title">{f.title}</h3>
                <p className="feature-desc">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Pricing preview ── */}
      <section className="section" id="precios">
        <div className="section-inner">
          <div className="section-label">Planes</div>
          <h2 className="section-heading">Simple y transparente</h2>
          <p className="section-sub">Comienza gratis, actualiza cuando lo necesites.</p>
          <div className="pricing-grid">
            {PLANS.map((plan, i) => (
              <div key={i} className={`pricing-card ${plan.highlighted ? 'pricing-card--highlight' : ''}`}>
                {plan.highlighted && <div className="pricing-popular">Más popular</div>}
                <div className="pricing-name" style={{ color: plan.color }}>{plan.name}</div>
                <div className="pricing-price">
                  {plan.price}
                  <span className="pricing-period"> {plan.period}</span>
                </div>
                <ul className="pricing-features">
                  {plan.features.map((f, j) => (
                    <li key={j}>
                      <Check size={14} style={{ color: plan.color, flexShrink:0 }} />
                      {f}
                    </li>
                  ))}
                </ul>
                <Link to={plan.ctaTo} className={`btn w-full ${plan.highlighted ? 'btn-primary-pets' : 'btn-ghost'}`}
                  style={{ justifyContent:'center', marginTop:'auto' }}>
                  {plan.cta}
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA final ── */}
      <section className="section cta-section">
        <div className="section-inner" style={{ textAlign:'center' }}>
          <div style={{ fontSize:'3rem', marginBottom:'1rem' }}>🐾</div>
          <h2 className="section-heading">¿Listo para cuidar mejor a tu pana?</h2>
          <p className="section-sub">Únete gratis hoy, sin tarjeta de crédito.</p>
          <Link to="/registro" className="btn btn-primary-pets" style={{ padding:'0.875rem 2.5rem', fontSize:'1rem', marginTop:'1rem' }}>
            Crear cuenta gratis <ArrowRight size={16} />
          </Link>
        </div>
      </section>

      {/* ── Footer ── */}
      <footer className="landing-footer">
        <div className="landing-nav-inner">
          <div className="app-logo" style={{ textDecoration:'none' }}>
            <PawPrint size={18} style={{ color:'var(--pets-500)' }} />
            <span style={{ color:'var(--pets-500)', fontWeight:800 }}>Panas</span>
          </div>
          <div style={{ fontSize:'0.78rem', color:'var(--text-muted)' }}>
            © 2026 Panas · Calendario para tu Mascota
          </div>
          <div style={{ display:'flex', gap:'1.5rem' }}>
            <Link to="/precios" className="landing-nav-link" style={{ fontSize:'0.78rem' }}>Precios</Link>
            <Link to="/login" className="landing-nav-link" style={{ fontSize:'0.78rem' }}>Ingresar</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
