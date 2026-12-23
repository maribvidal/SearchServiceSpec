import {
  ArrowRight,
  Code2,
  GitCompare,
  Globe,
  Search,
  ShieldCheck,
  Sparkles,
  Terminal,
  Zap,
} from 'lucide-react';

const SEARCH_SERVICE_URL =
  import.meta.env.VITE_SEARCH_SERVICE_URL || '[suspicious link removed]';

function LandingPage({ onLogin, onSignup }) {
  return (
    <div className="landing-wrapper">
      {/* Hero principal */}
      <section className="landing-hero">
        <span className="brand-badge">Crawler + IA + Search API</span>
        <h2 className="landing-title">
          Convertí cualquier sitio web en una{' '}
          <span className="landing-highlight">API de búsqueda</span> en minutos
        </h2>
        <p className="landing-subtitle">
          Registrá dominios, generá extractores con IA, compará cambios entre capturas y consultá
          el índice actualizado desde el Playground o desde tus aplicaciones con tu API Key.
        </p>

        <div className="landing-actions">
          <button type="button" className="btn-primary btn-lg" onClick={onSignup}>
            Crear cuenta gratis
            <ArrowRight size={17} />
          </button>
          <button type="button" className="btn-lg" onClick={onLogin}>
            Iniciar sesión
          </button>
        </div>
      </section>

      {/* Flujo en 3 pasos */}
      <section className="landing-steps">
        <div className="card step-card">
          <div className="step-icon">
            <Globe size={20} />
          </div>
          <h3>1. Registrá y monitoreá</h3>
          <p>
            Definí la URL base, la profundidad de rastreo y la frecuencia de captura. Seguí cada
            ejecución desde el historial paginado.
          </p>
        </div>

        <div className="card step-card">
          <div className="step-icon">
            <Sparkles size={20} />
          </div>
          <h3>2. Generá con IA y probá</h3>
          <p>
            Creá tu <code>documentExtractor</code> y <code>pageResolver</code> asistido por IA sobre
            el HTML real y validalos en vivo antes de guardar.
          </p>
        </div>

        <div className="card step-card">
          <div className="step-icon">
            <Search size={20} />
          </div>
          <h3>3. Buscá desde la API</h3>
          <p>
            Probá tus consultas en el <strong>Playground</strong> integrado o consumí{' '}
            <code>GET /search?q=...</code> con tu API Key.
          </p>
        </div>
      </section>

      {/* Capacidades destacadas */}
      <section className="landing-steps">
        <div className="card step-card">
          <div className="step-icon">
            <GitCompare size={20} />
          </div>
          <h3>Comparador de capturas</h3>
          <p>
            Contrastá dos snapshots de un mismo sitio para detectar al instante documentos agregados,
            modificados o eliminados.
          </p>
        </div>

        <div className="card step-card">
          <div className="step-icon">
            <Code2 size={20} />
          </div>
          <h3>Tarjetas o JSON listo</h3>
          <p>
            Navegá la información extraída en vista de tarjetas con campos dinámicos o exportá el
            payload JSON completo con un clic.
          </p>
        </div>

        <div className="card step-card">
          <div className="step-icon">
            <ShieldCheck size={20} />
          </div>
          <h3>Sandbox y Auth0</h3>
          <p>
            Tus scripts corren aislados en un entorno seguro y cada usuario gestiona sus sitios y su
            propia API Key regenerable.
          </p>
        </div>
      </section>

      {/* Preview técnica estilo consola */}
      <section className="card landing-preview">
        <div className="preview-header">
          <div className="preview-title">
            <Terminal size={16} />
            <span>Ejemplo de integración externa</span>
          </div>
          <div className="preview-badges">
            <span className="badge badge-completed">
              <Zap size={12} /> Full-Text Index
            </span>
            <span className="badge badge-idle">
              <ShieldCheck size={12} /> API Key Auth
            </span>
          </div>
        </div>
        <pre className="code-viewer">{`curl -H "Authorization: <TU_API_KEY>" \\
  "${SEARCH_SERVICE_URL}/search?q=inteligencia+artificial"

// Respuesta (200 OK)
[
  {
    "name": "Subsidios CyT — Convocatoria 2026",
    "url": "https://unlp.edu.ar/category/investigacion/subsidios-cyt/",
    "description": "Financiamiento para proyectos de investigación...",
    "score": 1.85
  }
]`}</pre>
      </section>
    </div>
  );
}

export default LandingPage;