import { Globe, Code2, Search, ArrowRight, Terminal, ShieldCheck, Zap } from 'lucide-react';

const SEARCH_SERVICE_URL = import.meta.env.VITE_SEARCH_SERVICE_URL

function LandingPage({ onLogin, onSignup }) {
  return (
    <div className="landing-wrapper">
      {/* Hero principal */}
      <section className="landing-hero">
        <span className="brand-badge">Crawler + Search API</span>
        <h2 className="landing-title">
          Convertí cualquier sitio web en una{' '}
          <span className="landing-highlight">API de búsqueda</span> en minutos
        </h2>
        <p className="landing-subtitle">
          Registrá dominios, extraé datos estructurados con Cheerio de forma programada y consultá
          el índice actualizado desde tus aplicaciones con tu API Key.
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
          <h3>1. Registrá tus sitios</h3>
          <p>
            Definí la URL base, el nivel de profundidad de rastreo y cada cuánto tiempo querés
            recapturar el contenido.
          </p>
        </div>

        <div className="card step-card">
          <div className="step-icon">
            <Code2 size={20} />
          </div>
          <h3>2. Extraé con Cheerio</h3>
          <p>
            Escribí selectores CSS en JavaScript (o generá el extractor automáticamente) que se ejecutan
            en un sandbox aislado.
          </p>
        </div>

        <div className="card step-card">
          <div className="step-icon">
            <Search size={20} />
          </div>
          <h3>3. Buscá por API</h3>
          <p>
            Consultá <code>GET /search?q=...</code> con tu API Key y obtené resultados ordenados por
            relevancia sobre la última captura.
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
        <pre className="code-viewer">{`curl -H "Authorization: Bearer <TU_API_KEY>" \\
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
