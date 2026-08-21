import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  PawPrint, Heart, Calendar, Bell, Users, Shield, Star, ArrowRight,
  Check, Sparkles, ChevronDown, ChevronUp
} from 'lucide-react';

const FEATURES = [
  {
    icon: <PawPrint size={24} />,
    title: 'Perfil y Ficha de tu Pana',
    desc: 'Registra raza, cumpleaños, peso, fotos y notas especiales de cada compañero en tu hogar.',
    tag: 'Esencial'
  },
  {
    icon: <Heart size={24} />,
    title: 'Historial de Salud & Veterinario',
    desc: 'Control integral de vacunas, tratamientos activos, síntomas, cirugías y visitas médicas.',
    tag: 'Salud'
  },
  {
    icon: <Calendar size={24} />,
    title: 'Calendario Visual Inteligente',
    desc: 'Visualiza en un mes interactivo cada dosis de medicamento, baño, comida y citas pendientes.',
    tag: 'Organización'
  },
  {
    icon: <Bell size={24} />,
    title: 'Recordatorios Automatizados',
    desc: 'Alertas tempranas para no olvidar la próxima dosis de antipulgas, desparasitante o corte.',
    tag: 'Alertas'
  },
  {
    icon: <Users size={24} />,
    title: 'Cuidado Colaborativo en Familia',
    desc: 'Invita a tu familia, paseador o veterinario para mantener el historial siempre sincronizado.',
    tag: 'Compartido'
  },
  {
    icon: <Shield size={24} />,
    title: 'Privacidad y Nube Segura',
    desc: 'Toda tu información cifrada y accesible al instante desde cualquier teléfono o laptop.',
    tag: 'Seguridad'
  },
];

const TESTIMONIALS = [
  {
    name: 'Carolina & Mateo',
    role: 'Tutores de Paris y Perla (Caniches)',
    text: '“Teníamos problemas recordando las fechas exactas del Bravecto y el cambio de comida. Con Panas todo está en un solo lugar y la interfaz es hermosa.”',
    rating: 5,
    avatar: '🐩'
  },
  {
    name: 'Dr. Alejandro Morales',
    role: 'Médico Veterinario',
    text: '“Cuando mis clientes usan Panas, las consultas son mucho más rápidas y precisas. El historial de tratamientos es impecable.”',
    rating: 5,
    avatar: '👨‍⚕️'
  },
  {
    name: 'Valeria Gómez',
    role: 'Tutora de Milo (Golden Retriever)',
    text: '“La vista mensual y las notificaciones me han salvado de olvidar las vacunas anuales. 100% recomendado para cualquier amante de los animales.”',
    rating: 5,
    avatar: '🐕'
  }
];

const FAQS = [
  {
    q: '¿Es realmente gratis empezar?',
    a: '¡Sí! Puedes usar el plan Gratis de por vida para registrar a tu mascota y llevar todo su historial básico sin necesidad de ingresar tarjeta de crédito.'
  },
  {
    q: '¿Cómo funciona la sincronización con mi familia?',
    a: 'En los planes Pro e IA, puedes enviar invitaciones por correo para que tu pareja, hijos o cuidadores puedan registrar dosis y ver el calendario en tiempo real.'
  },
  {
    q: '¿Puedo subir fotos de mis mascotas y recetas médicas?',
    a: 'Sí, puedes personalizar el perfil con sus mejores fotos y adjuntar comprobantes o recordatorios de tratamientos.'
  },
  {
    q: '¿Puedo cancelar o cambiar de plan cuando quiera?',
    a: 'Por supuesto. Las suscripciones son sin compromiso y puedes cancelar o cambiar entre mensual y anual con un solo clic.'
  }
];

export default function LandingPage() {
  const [billingAnnual, setBillingAnnual] = useState(false);
  const [openFaq, setOpenFaq] = useState(null);

  const toggleFaq = (index) => {
    setOpenFaq(openFaq === index ? null : index);
  };

  const proPrice = billingAnnual ? '$1.600' : '$2.000';
  const aiPrice = billingAnnual ? '$8.000' : '$10.000';

  return (
    <div className="landing">
      {/* ── Nav ── */}
      <nav className="landing-nav" role="navigation" aria-label="Navegación principal">
        <div className="landing-nav-inner">
          <Link to="/" className="app-logo">
            <div className="app-logo-icon">
              <PawPrint size={20} />
            </div>
            <span>Panas<span style={{ color: 'var(--pets-500)' }}>.</span></span>
          </Link>
          <div className="landing-nav-links">
            <a href="#features" className="landing-nav-link">Funciones</a>
            <Link to="/precios" className="landing-nav-link">Precios</Link>
            <Link to="/login" className="btn btn-ghost btn-sm">Iniciar sesión</Link>
            <Link to="/registro" className="btn btn-primary-pets btn-sm">Comenzar gratis</Link>
          </div>
        </div>
      </nav>

      {/* ── Hero Section ── */}
      <section className="hero">
        <div className="hero-inner">
          <div className="hero-badge">
            <Sparkles size={14} style={{ color: 'var(--pets-500)' }} />
            <span>El nuevo estándar en cuidado de mascotas</span>
          </div>

          <h1 className="hero-title">
            El bienestar de tus <br />
            <span className="text-display-gradient">panas, perfectamente</span> organizado.
          </h1>

          <p className="hero-subtitle">
            Lleva el control de vacunas, alimentación, dosis de antipulgas y tratamientos de tus compañeros peludos en una plataforma moderna, intuitiva y colaborativa.
          </p>

          <div className="hero-ctas">
            <Link to="/registro" className="btn btn-primary-pets btn-lg">
              Crear cuenta gratis <ArrowRight size={18} />
            </Link>
            <Link to="/precios" className="btn btn-ghost btn-lg">
              Explorar Planes
            </Link>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', marginTop: '0.5rem', flexWrap: 'wrap' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
              <Check size={16} style={{ color: 'var(--success)' }} /> Sin tarjeta de crédito
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
              <Check size={16} style={{ color: 'var(--success)' }} /> Listo en 30 segundos
            </div>
          </div>
        </div>

        {/* Hero Visual: Inspired by user's white poodles */}
        <div className="hero-visual">
          <div className="hero-showcase-container">
            <div className="hero-photo-card">
              <img
                src="/mascotas-panas.jpg"
                alt="Panas - Paris y Perla"
                className="hero-photo-img"
                onError={(e) => {
                  e.target.src = 'https://images.unsplash.com/photo-1583511655857-d19b40a7a54e?w=800&auto=format&fit=crop&q=80';
                }}
              />
              <div className="hero-floating-badge">
                <Heart size={14} fill="currentColor" /> Panas VIP · Paris & Perla
              </div>
              <div className="hero-photo-overlay">
                <div>
                  <div style={{ fontWeight: 800, fontSize: '1.15rem' }}>Paris & Perla</div>
                  <div style={{ fontSize: '0.8rem', opacity: 0.9 }}>Caniches Toy · 6 & 4 años · Moñitos Rosas 🎀</div>
                </div>
                <span className="badge badge-success" style={{ background: 'rgba(16,185,129,0.9)', color: '#fff', border: 'none' }}>
                  ✓ Salud al día
                </span>
              </div>
            </div>

            {/* Quick mini live status cards */}
            <div className="hero-mini-cards">
              <div className="hero-mini-card">
                <div className="hero-mini-icon" style={{ background: 'var(--warning-bg)', color: 'var(--warning)' }}>
                  🐛
                </div>
                <div>
                  <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: 600 }}>ANTIPULGAS</div>
                  <div style={{ fontSize: '0.85rem', fontWeight: 800 }}>Bravecto en 12 días</div>
                </div>
              </div>

              <div className="hero-mini-card">
                <div className="hero-mini-icon" style={{ background: 'var(--success-bg)', color: 'var(--success)' }}>
                  🍗
                </div>
                <div>
                  <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: 600 }}>ALIMENTACIÓN</div>
                  <div style={{ fontSize: '0.85rem', fontWeight: 800 }}>Royal Canin · 3.5 kg</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Features Bento Section ── */}
      <section className="section" id="features" style={{ background: 'var(--bg-surface)' }}>
        <div className="section-inner">
          <div style={{ textAlign: 'center', maxWidth: 700, margin: '0 auto 2.5rem' }}>
            <span className="section-label">Funcionalidades Principales</span>
            <h2 className="section-heading">Todo lo que necesitas para cuidar a tus panas</h2>
            <p className="section-sub" style={{ margin: '0 auto' }}>
              Diseñado meticulosamente para que ningún detalle de su salud y rutina se pase por alto.
            </p>
          </div>

          <div className="features-grid">
            {FEATURES.map((f, i) => (
              <div key={i} className="feature-card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <div className="feature-icon">{f.icon}</div>
                  <span className="badge badge-amber">{f.tag}</span>
                </div>
                <h3 className="feature-title">{f.title}</h3>
                <p className="feature-desc">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Testimonials ── */}
      <section className="section" style={{ background: 'var(--bg-base)' }}>
        <div className="section-inner">
          <div style={{ textAlign: 'center', maxWidth: 650, margin: '0 auto 3rem' }}>
            <span className="section-label">Comunidad Panas</span>
            <h2 className="section-heading">Familias y veterinarios felices</h2>
            <p className="section-sub" style={{ margin: '0 auto' }}>
              Miles de momentos organizados y mascotas con vidas más saludables y felices.
            </p>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.5rem' }}>
            {TESTIMONIALS.map((t, i) => (
              <div key={i} className="card" style={{ display: 'flex', flexDirection: 'column', gap: '1rem', position: 'relative' }}>
                <div style={{ display: 'flex', gap: '0.25rem', color: '#f59e0b' }}>
                  {[...Array(t.rating)].map((_, r) => (
                    <Star key={r} size={16} fill="currentColor" />
                  ))}
                </div>
                <p style={{ fontStyle: 'italic', color: 'var(--text-secondary)', fontSize: '0.95rem', flex: 1 }}>
                  {t.text}
                </p>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', borderTop: '1px solid var(--border-light)', paddingTop: '0.75rem' }}>
                  <div style={{ fontSize: '1.6rem', background: 'var(--bg-surface-soft)', width: 42, height: 42, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    {t.avatar}
                  </div>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>{t.name}</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{t.role}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Pricing Preview ── */}
      <section className="section" id="precios" style={{ background: 'var(--bg-surface)' }}>
        <div className="section-inner">
          <div style={{ textAlign: 'center', maxWidth: 650, margin: '0 auto 2rem' }}>
            <span className="section-label">Planes & Tarifas</span>
            <h2 className="section-heading">Simple, justo y transparente</h2>
            <p className="section-sub" style={{ margin: '0 auto 1.5rem' }}>
              Comienza gratis hoy mismo y actualiza solo si requieres funciones avanzadas o múltiples cuidadores.
            </p>

            {/* Toggle Annual/Monthly */}
            <div style={{ display: 'inline-flex', alignItems: 'center', background: 'var(--bg-surface-soft)', padding: '0.35rem', borderRadius: 'var(--radius-full)', border: '1px solid var(--border)', gap: '0.5rem' }}>
              <button
                type="button"
                onClick={() => setBillingAnnual(false)}
                style={{
                  padding: '0.4rem 1.25rem', borderRadius: 'var(--radius-full)', border: 'none',
                  background: !billingAnnual ? 'var(--bg-card)' : 'transparent',
                  fontWeight: !billingAnnual ? 700 : 500,
                  boxShadow: !billingAnnual ? 'var(--shadow-xs)' : 'none',
                  cursor: 'pointer', color: !billingAnnual ? 'var(--text-primary)' : 'var(--text-muted)'
                }}
              >
                Mensual
              </button>
              <button
                type="button"
                onClick={() => setBillingAnnual(true)}
                style={{
                  padding: '0.4rem 1.25rem', borderRadius: 'var(--radius-full)', border: 'none',
                  background: billingAnnual ? 'var(--bg-card)' : 'transparent',
                  fontWeight: billingAnnual ? 700 : 500,
                  boxShadow: billingAnnual ? 'var(--shadow-xs)' : 'none',
                  cursor: 'pointer', color: billingAnnual ? 'var(--text-primary)' : 'var(--text-muted)',
                  display: 'flex', alignItems: 'center', gap: '0.4rem'
                }}
              >
                Anual <span className="badge badge-pink" style={{ fontSize: '0.68rem', padding: '0.15rem 0.4rem' }}>-20% OFF</span>
              </button>
            </div>
          </div>

          <div className="pricing-grid">
            {/* Free */}
            <div className="pricing-card">
              <div className="pricing-name" style={{ color: 'var(--text-secondary)' }}>Básico</div>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '1rem' }}>Ideal para empezar a cuidar a tu primer pana.</p>
              <div className="pricing-price">
                $0 <span className="pricing-period">para siempre</span>
              </div>
              <ul className="pricing-features">
                <li><Check size={16} style={{ color: 'var(--success)' }} /> 1 Mascota registrada</li>
                <li><Check size={16} style={{ color: 'var(--success)' }} /> Historial de salud (30 días)</li>
                <li><Check size={16} style={{ color: 'var(--success)' }} /> Calendario básico de eventos</li>
                <li><Check size={16} style={{ color: 'var(--success)' }} /> Recordatorios en app</li>
              </ul>
              <Link to="/registro" className="btn btn-ghost w-full" style={{ marginTop: 'auto' }}>
                Comenzar Gratis
              </Link>
            </div>

            {/* Pro */}
            <div className="pricing-card pricing-card--highlight">
              <div className="pricing-popular">Más Popular</div>
              <div className="pricing-name" style={{ color: 'var(--pets-500)' }}>Pro Familiar</div>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '1rem' }}>Para familias que desean el mejor cuidado sin límites.</p>
              <div className="pricing-price">
                {proPrice} <span className="pricing-period">COP / mes</span>
              </div>
              <ul className="pricing-features">
                <li><Check size={16} style={{ color: 'var(--pets-500)' }} /> <strong>Mascotas ilimitadas</strong></li>
                <li><Check size={16} style={{ color: 'var(--pets-500)' }} /> Historial completo de por vida</li>
                <li><Check size={16} style={{ color: 'var(--pets-500)' }} /> Compartir con hasta 5 cuidadores</li>
                <li><Check size={16} style={{ color: 'var(--pets-500)' }} /> Fotos y recetas (1 GB)</li>
                <li><Check size={16} style={{ color: 'var(--pets-500)' }} /> Exportar cartilla en PDF</li>
                <li><Check size={16} style={{ color: 'var(--pets-500)' }} /> Recordatorios automáticos</li>
              </ul>
              <Link to="/registro?plan=pro" className="btn btn-primary-pets w-full" style={{ marginTop: 'auto' }}>
                Probar Plan Pro
              </Link>
            </div>

            {/* AI */}
            <div className="pricing-card">
              <div className="pricing-name" style={{ color: 'var(--info)' }}>IA Veterinaria</div>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '1rem' }}>Asistente inteligente 24/7 y análisis avanzado de salud.</p>
              <div className="pricing-price">
                {aiPrice} <span className="pricing-period">COP / mes</span>
              </div>
              <ul className="pricing-features">
                <li><Check size={16} style={{ color: 'var(--info)' }} /> Todo lo incluido en Pro</li>
                <li><Check size={16} style={{ color: 'var(--info)' }} /> Agente IA de salud y síntomas</li>
                <li><Check size={16} style={{ color: 'var(--info)' }} /> OCR de facturas y recetas</li>
                <li><Check size={16} style={{ color: 'var(--info)' }} /> Recomendaciones nutricionales IA</li>
                <li><Check size={16} style={{ color: 'var(--info)' }} /> Hasta 10 cuidadores por mascota</li>
              </ul>
              <Link to="/registro?plan=ai" className="btn btn-ghost w-full" style={{ marginTop: 'auto', borderColor: 'var(--info)', color: 'var(--info)' }}>
                Comenzar con IA
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ── FAQ Section ── */}
      <section className="section" style={{ background: 'var(--bg-base)' }}>
        <div className="section-inner" style={{ maxWidth: 780 }}>
          <div style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
            <span className="section-label">Dudas Habituales</span>
            <h2 className="section-heading">Preguntas Frecuentes</h2>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {FAQS.map((faq, idx) => (
              <div
                key={idx}
                className="card"
                style={{ cursor: 'pointer', padding: '1.25rem 1.5rem' }}
                onClick={() => toggleFaq(idx)}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontWeight: 700 }}>
                  <span>{faq.q}</span>
                  {openFaq === idx ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                </div>
                {openFaq === idx && (
                  <p style={{ marginTop: '0.85rem', color: 'var(--text-secondary)', fontSize: '0.92rem', lineHeight: 1.6 }}>
                    {faq.a}
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA Final ── */}
      <section className="cta-section">
        <div className="section-inner" style={{ textAlign: 'center', position: 'relative', zIndex: 1 }}>
          <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>🐾 🎀</div>
          <h2 className="section-heading">¿Listo para darle el mejor cuidado a tu pana?</h2>
          <p className="section-sub" style={{ margin: '0 auto 2rem', opacity: 0.95 }}>
            Únete a la plataforma pensada por y para amantes de los animales. Comienza gratis hoy.
          </p>
          <Link to="/registro" className="btn btn-primary-pink btn-lg" style={{ background: 'white', color: 'var(--pets-600)', boxShadow: '0 8px 30px rgba(0,0,0,0.2)' }}>
            Crear cuenta gratis <ArrowRight size={18} />
          </Link>
        </div>
      </section>

      {/* ── Footer ── */}
      <footer className="landing-footer">
        <div className="landing-nav-inner" style={{ flexWrap: 'wrap', gap: '1.5rem' }}>
          <div className="app-logo">
            <div className="app-logo-icon">
              <PawPrint size={18} />
            </div>
            <span>Panas<span style={{ color: 'var(--pets-500)' }}>.</span></span>
          </div>

          <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
            © {new Date().getFullYear()} Panas Pet Calendar. Hecho con ❤️ para Paris, Perla y todos los panas.
          </div>

          <div style={{ display: 'flex', gap: '1.5rem' }}>
            <Link to="/precios" className="landing-nav-link">Precios</Link>
            <Link to="/login" className="landing-nav-link">Ingresar</Link>
            <Link to="/registro" className="landing-nav-link">Registrarse</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
