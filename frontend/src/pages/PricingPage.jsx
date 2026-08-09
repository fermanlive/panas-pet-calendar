import { Link } from 'react-router-dom';
import { PawPrint, Check, Star } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

const PLANS = [
  {
    id: 'free',
    name: 'Gratis',
    price: '$0',
    period: 'para siempre',
    color: 'var(--text-secondary)',
    borderColor: 'var(--border)',
    features: [
      { text: '1 mascota', included: true },
      { text: 'Historial 30 días', included: true },
      { text: 'Registro de eventos básico', included: true },
      { text: 'Recordatorios en app', included: true },
      { text: 'Mascotas ilimitadas', included: false },
      { text: 'Compartir con familia', included: false },
      { text: 'Historial 1 año', included: false },
      { text: 'Fotos e imágenes', included: false },
      { text: 'Exportar PDF', included: false },
      { text: 'Agente IA', included: false },
    ],
    cta: 'Comenzar gratis',
    ctaTo: '/registro',
    highlighted: false,
  },
  {
    id: 'pro',
    name: 'Pro',
    price: '$2.000',
    period: 'COP / mes',
    color: 'var(--pets-500)',
    borderColor: 'var(--pets-500)',
    badge: 'Más popular',
    features: [
      { text: 'Mascotas ilimitadas', included: true },
      { text: 'Historial 1 año completo', included: true },
      { text: 'Compartir hasta 5 usuarios por mascota', included: true },
      { text: 'Fotos (1 GB)', included: true },
      { text: 'Exportar PDF mensual', included: true },
      { text: 'Recordatorios push', included: true },
      { text: 'Sincronización en la nube', included: true },
      { text: 'Soporte prioritario', included: true },
      { text: 'OCR de facturas', included: false },
      { text: 'Agente IA de salud', included: false },
    ],
    cta: 'Comenzar Plan Pro',
    ctaTo: '/registro?plan=pro',
    highlighted: true,
  },
  {
    id: 'ai',
    name: 'IA',
    price: '$10.000',
    period: 'COP / mes',
    color: 'hsl(208, 80%, 50%)',
    borderColor: 'hsl(208, 80%, 50%)',
    features: [
      { text: 'Todo lo del Plan Pro', included: true },
      { text: 'OCR automático de facturas', included: true },
      { text: 'Agente IA conversacional de salud', included: true },
      { text: 'Análisis de síntomas y sugerencias', included: true },
      { text: 'Resumen mensual inteligente (PDF)', included: true },
      { text: 'Recomendaciones de alimentación por IA', included: true },
      { text: 'Fotos (5 GB)', included: true },
      { text: 'Compartir hasta 10 usuarios por mascota', included: true },
      { text: 'Soporte premium 24/7', included: true },
      { text: 'Acceso anticipado a nuevas funciones', included: true },
    ],
    cta: 'Comenzar Plan IA',
    ctaTo: '/registro?plan=ai',
    highlighted: false,
  },
];

const FAQ = [
  { q: '¿Puedo cancelar en cualquier momento?', a: 'Sí, puedes cancelar tu suscripción cuando quieras. Seguirás teniendo acceso hasta el final del período pagado.' },
  { q: '¿Qué pasa con mis datos si cancelo?', a: 'Tus datos se guardan por 90 días después de cancelar. Puedes exportar todo antes de cancelar.' },
  { q: '¿Cómo funciona el agente IA?', a: 'El agente IA analiza el historial de tu mascota y te da sugerencias personalizadas sobre salud, alimentación y posibles señales de alerta.' },
  { q: '¿Los pagos son seguros?', a: 'Sí, usamos Bold — una pasarela de pago colombiana certificada que acepta PSE, Nequi, Daviplata y tarjetas.' },
];

export default function PricingPage() {
  const { user } = useAuth();

  return (
    <div className="landing">
      {/* Nav */}
      <nav className="landing-nav">
        <div className="landing-nav-inner">
          <Link to="/" className="app-logo">
            <PawPrint size={22} style={{ color: 'var(--pets-500)' }} />
            <span style={{ color: 'var(--pets-500)', fontWeight: 800 }}>Panas</span>
          </Link>
          <div className="landing-nav-links">
            <Link to="/precios" className="landing-nav-link" style={{ color: 'var(--pets-500)', fontWeight: 700 }}>Precios</Link>
            {user
              ? <Link to="/app" className="btn btn-primary-pets btn-sm">Ir a mi cuenta</Link>
              : <>
                  <Link to="/login" className="btn btn-ghost btn-sm">Iniciar sesión</Link>
                  <Link to="/registro" className="btn btn-primary-pets btn-sm">Comenzar gratis</Link>
                </>
            }
          </div>
        </div>
      </nav>

      {/* Header */}
      <section className="section" style={{ textAlign: 'center', paddingTop: '5rem', paddingBottom: '1rem' }}>
        <div className="section-inner">
          <div className="section-label"><Star size={12}/> Sin sorpresas</div>
          <h1 className="section-heading">Planes simples y transparentes</h1>
          <p className="section-sub">Comienza gratis. Actualiza cuando tu mascota lo necesite.</p>
        </div>
      </section>

      {/* Pricing cards */}
      <section className="section" style={{ paddingTop: '1rem' }}>
        <div className="section-inner">
          <div className="pricing-grid pricing-grid--full">
            {PLANS.map(plan => (
              <div
                key={plan.id}
                className={`pricing-card ${plan.highlighted ? 'pricing-card--highlight' : ''}`}
                style={plan.highlighted ? {} : { borderColor: `${plan.borderColor}30` }}
              >
                {plan.badge && <div className="pricing-popular">{plan.badge}</div>}
                <div className="pricing-name" style={{ color: plan.color }}>{plan.name}</div>
                <div className="pricing-price">
                  {plan.price}
                  <span className="pricing-period"> {plan.period}</span>
                </div>
                <ul className="pricing-features pricing-features--full">
                  {plan.features.map((f, i) => (
                    <li key={i} style={{ opacity: f.included ? 1 : 0.35 }}>
                      <Check size={14} style={{ color: f.included ? plan.color : 'var(--text-muted)', flexShrink: 0 }} />
                      {f.text}
                    </li>
                  ))}
                </ul>
                {user && user.plan === plan.id ? (
                  <div className="btn btn-ghost w-full" style={{ justifyContent: 'center', marginTop: 'auto', opacity: 0.6, cursor: 'default' }}>
                    ✓ Plan actual
                  </div>
                ) : (
                  <Link
                    to={user ? '/app/cuenta' : plan.ctaTo}
                    className={`btn w-full ${plan.highlighted ? 'btn-primary-pets' : 'btn-ghost'}`}
                    style={{ justifyContent: 'center', marginTop: 'auto' }}
                  >
                    {plan.cta}
                  </Link>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="section" style={{ background: 'white' }}>
        <div className="section-inner" style={{ maxWidth: 700 }}>
          <h2 className="section-heading" style={{ textAlign: 'center', marginBottom: '2rem' }}>Preguntas frecuentes</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {FAQ.map((item, i) => (
              <div key={i} className="card" style={{ padding: '1.25rem 1.5rem' }}>
                <div style={{ fontWeight: 700, marginBottom: '0.4rem' }}>{item.q}</div>
                <div style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>{item.a}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="landing-footer">
        <div className="landing-nav-inner">
          <div className="app-logo">
            <PawPrint size={18} style={{ color: 'var(--pets-500)' }} />
            <span style={{ color: 'var(--pets-500)', fontWeight: 800 }}>Panas</span>
          </div>
          <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>© 2026 Panas · Calendario para tu Mascota</div>
          <div style={{ display: 'flex', gap: '1.5rem' }}>
            <Link to="/" className="landing-nav-link" style={{ fontSize: '0.78rem' }}>Inicio</Link>
            <Link to="/login" className="landing-nav-link" style={{ fontSize: '0.78rem' }}>Ingresar</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
