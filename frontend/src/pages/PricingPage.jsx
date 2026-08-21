import { useState } from 'react';
import { Link } from 'react-router-dom';
import { PawPrint, Check, Sparkles, HelpCircle } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

const FAQ = [
  {
    q: '¿Puedo cancelar o cambiar mi suscripción en cualquier momento?',
    a: 'Sí, no hay contratos ni permanencia forzosa. Puedes cancelar tu suscripción con un clic y seguirás disfrutando del servicio hasta finalizar tu período facturado.'
  },
  {
    q: '¿Qué métodos de pago aceptan?',
    a: 'Aceptamos todas las tarjetas de crédito y débito (Visa, Mastercard, Amex), así como transferencias locales vía PSE, Nequi y Daviplata.'
  },
  {
    q: '¿Qué ocurre con los datos de mis mascotas si vuelvo al plan gratuito?',
    a: 'Toda tu información y fotos históricas se preservan intactas durante 90 días para que puedas reactivar tu plan cuando lo desees o descargar tu copia de seguridad.'
  },
  {
    q: '¿Cómo funciona la función de IA Veterinaria?',
    a: 'Analiza en segundos el historial clínico, peso y síntomas de tu mascota para brindarte resúmenes claros, advertir posibles alertas tempranas y ayudarte a formular preguntas precisas para tu veterinario.'
  },
];

export default function PricingPage() {
  const { user } = useAuth();
  const [isAnnual, setIsAnnual] = useState(false);

  const proPrice = isAnnual ? '$1.600' : '$2.000';
  const aiPrice = isAnnual ? '$8.000' : '$10.000';
  const billingPeriod = isAnnual ? 'COP / mes (facturado anualmente)' : 'COP / mes';

  const PLANS = [
    {
      id: 'free',
      name: 'Básico Gratuito',
      price: '$0',
      period: 'para siempre',
      color: 'var(--text-secondary)',
      borderColor: 'var(--border)',
      badge: null,
      desc: 'Ideal para comenzar con tu primera mascota.',
      features: [
        { text: '1 mascota registrada', included: true },
        { text: 'Historial clínico básico (30 días)', included: true },
        { text: 'Registro de antipulgas y vacunas', included: true },
        { text: 'Calendario mensual de eventos', included: true },
        { text: 'Recordatorios en la app', included: true },
        { text: 'Mascotas ilimitadas', included: false },
        { text: 'Acceso compartido para familiares', included: false },
        { text: 'Fotos y recetas (1 GB)', included: false },
        { text: 'Exportar cartilla en PDF', included: false },
        { text: 'Asistente IA de salud', included: false },
      ],
      cta: 'Comenzar Gratis',
      ctaTo: '/registro',
      highlighted: false,
    },
    {
      id: 'pro',
      name: 'Pro Familiar',
      price: proPrice,
      period: billingPeriod,
      color: 'var(--pets-500)',
      borderColor: 'var(--pets-500)',
      badge: 'Más Popular',
      desc: 'El plan favorito de las familias amantes de las mascotas.',
      features: [
        { text: 'Mascotas ilimitadas', included: true },
        { text: 'Historial completo de por vida', included: true },
        { text: 'Compartir con hasta 5 cuidadores', included: true },
        { text: 'Fotos en alta resolución (1 GB)', included: true },
        { text: 'Exportar cartilla médica en PDF', included: true },
        { text: 'Recordatorios automáticos por email y push', included: true },
        { text: 'Sincronización en la nube multi-dispositivo', included: true },
        { text: 'Soporte prioritario por WhatsApp', included: true },
        { text: 'OCR de recetas veterinarias', included: false },
        { text: 'Asistente IA 24/7 de salud', included: false },
      ],
      cta: 'Elegir Plan Pro',
      ctaTo: '/registro?plan=pro',
      highlighted: true,
    },
    {
      id: 'ai',
      name: 'IA Veterinaria',
      price: aiPrice,
      period: billingPeriod,
      color: 'var(--info)',
      borderColor: 'var(--info)',
      badge: 'Inteligencia Artificial',
      desc: 'Tecnología de punta para el cuidado y nutrición de tus panas.',
      features: [
        { text: 'Todo lo incluido en el Plan Pro', included: true },
        { text: 'OCR automático de facturas y fórmulas médicas', included: true },
        { text: 'Agente conversacional de salud animal', included: true },
        { text: 'Análisis inteligente de síntomas y peso', included: true },
        { text: 'Resumen mensual predictivo en PDF', included: true },
        { text: 'Recomendaciones nutricionales personalizadas', included: true },
        { text: 'Fotos y documentos (5 GB)', included: true },
        { text: 'Compartir con hasta 10 cuidadores', included: true },
        { text: 'Acceso anticipado a nuevas funciones', included: true },
        { text: 'Soporte VIP directo', included: true },
      ],
      cta: 'Comenzar con IA',
      ctaTo: '/registro?plan=ai',
      highlighted: false,
    },
  ];

  return (
    <div className="landing">
      {/* Nav */}
      <nav className="landing-nav" role="navigation" aria-label="Navegación principal">
        <div className="landing-nav-inner">
          <Link to="/" className="app-logo">
            <div className="app-logo-icon">
              <PawPrint size={20} />
            </div>
            <span>Panas<span style={{ color: 'var(--pets-500)' }}>.</span></span>
          </Link>
          <div className="landing-nav-links">
            <Link to="/" className="landing-nav-link">Inicio</Link>
            <Link to="/precios" className="landing-nav-link" style={{ color: 'var(--pets-500)', fontWeight: 700 }}>Precios</Link>
            {user ? (
              <Link to="/app" className="btn btn-primary-pets btn-sm">Ir a mi cuenta</Link>
            ) : (
              <>
                <Link to="/login" className="btn btn-ghost btn-sm">Iniciar sesión</Link>
                <Link to="/registro" className="btn btn-primary-pets btn-sm">Comenzar gratis</Link>
              </>
            )}
          </div>
        </div>
      </nav>

      {/* Header & Toggle */}
      <section className="section" style={{ textAlign: 'center', paddingTop: '4.5rem', paddingBottom: '1rem' }}>
        <div className="section-inner" style={{ maxWidth: 750 }}>
          <div className="hero-badge" style={{ margin: '0 auto 1rem' }}>
            <Sparkles size={14} style={{ color: 'var(--pets-500)' }} /> Sin letras pequeñas
          </div>
          <h1 className="section-heading">Precios diseñados para cada tipo de familia</h1>
          <p className="section-sub" style={{ margin: '0 auto 2rem' }}>
            Comienza gratis para siempre y escala a funciones profesionales cuando tu hogar lo necesite.
          </p>

          {/* Billing Switcher */}
          <div style={{ display: 'inline-flex', alignItems: 'center', background: 'var(--bg-surface-soft)', padding: '0.35rem', borderRadius: 'var(--radius-full)', border: '1px solid var(--border)', gap: '0.5rem' }}>
            <button
              type="button"
              onClick={() => setIsAnnual(false)}
              style={{
                padding: '0.45rem 1.25rem', borderRadius: 'var(--radius-full)', border: 'none',
                background: !isAnnual ? 'var(--bg-card)' : 'transparent',
                fontWeight: !isAnnual ? 700 : 500,
                boxShadow: !isAnnual ? 'var(--shadow-xs)' : 'none',
                cursor: 'pointer', color: !isAnnual ? 'var(--text-primary)' : 'var(--text-muted)'
              }}
            >
              Pago Mensual
            </button>
            <button
              type="button"
              onClick={() => setIsAnnual(true)}
              style={{
                padding: '0.45rem 1.25rem', borderRadius: 'var(--radius-full)', border: 'none',
                background: isAnnual ? 'var(--bg-card)' : 'transparent',
                fontWeight: isAnnual ? 700 : 500,
                boxShadow: isAnnual ? 'var(--shadow-xs)' : 'none',
                cursor: 'pointer', color: isAnnual ? 'var(--text-primary)' : 'var(--text-muted)',
                display: 'flex', alignItems: 'center', gap: '0.4rem'
              }}
            >
              Pago Anual <span className="badge badge-pink" style={{ fontSize: '0.68rem', padding: '0.15rem 0.4rem' }}>Ahorra 20%</span>
            </button>
          </div>
        </div>
      </section>

      {/* Pricing Cards */}
      <section className="section" style={{ paddingTop: '1.5rem' }}>
        <div className="section-inner">
          <div className="pricing-grid">
            {PLANS.map(plan => (
              <div
                key={plan.id}
                className={`pricing-card ${plan.highlighted ? 'pricing-card--highlight' : ''}`}
                style={plan.highlighted ? {} : { borderColor: `${plan.borderColor}40` }}
              >
                {plan.badge && <div className="pricing-popular">{plan.badge}</div>}
                <div className="pricing-name" style={{ color: plan.color }}>{plan.name}</div>
                <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '1.25rem' }}>{plan.desc}</p>
                <div className="pricing-price">
                  {plan.price}
                  <span className="pricing-period"> {plan.period}</span>
                </div>
                <ul className="pricing-features">
                  {plan.features.map((f, i) => (
                    <li key={i} style={{ opacity: f.included ? 1 : 0.35 }}>
                      <Check size={16} style={{ color: f.included ? plan.color : 'var(--text-muted)', flexShrink: 0 }} />
                      <span>{f.text}</span>
                    </li>
                  ))}
                </ul>
                {user && user.plan === plan.id ? (
                  <div className="btn btn-ghost w-full" style={{ justifyContent: 'center', marginTop: 'auto', opacity: 0.7, cursor: 'default' }}>
                    ✓ Tu Plan Actual
                  </div>
                ) : (
                  <Link
                    to={user ? '/app' : plan.ctaTo}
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
      <section className="section" style={{ background: 'var(--bg-surface)' }}>
        <div className="section-inner" style={{ maxWidth: 750 }}>
          <h2 className="section-heading" style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
            Preguntas Frecuentes sobre Facturación
          </h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {FAQ.map((item, i) => (
              <div key={i} className="card" style={{ padding: '1.4rem 1.6rem' }}>
                <div style={{ fontWeight: 700, marginBottom: '0.5rem', fontSize: '1.02rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <HelpCircle size={18} style={{ color: 'var(--pets-500)', flexShrink: 0 }} />
                  {item.q}
                </div>
                <div style={{ color: 'var(--text-secondary)', fontSize: '0.92rem', lineHeight: 1.6, paddingLeft: '1.65rem' }}>
                  {item.a}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="landing-footer">
        <div className="landing-nav-inner">
          <div className="app-logo">
            <div className="app-logo-icon">
              <PawPrint size={18} />
            </div>
            <span>Panas<span style={{ color: 'var(--pets-500)' }}>.</span></span>
          </div>
          <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
            © {new Date().getFullYear()} Panas Pet Calendar · Cuidado inteligente para tus mascotas.
          </div>
          <div style={{ display: 'flex', gap: '1.5rem' }}>
            <Link to="/" className="landing-nav-link">Inicio</Link>
            <Link to="/login" className="landing-nav-link">Ingresar</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
