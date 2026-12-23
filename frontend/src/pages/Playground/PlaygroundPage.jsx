import { useEffect, useState } from 'react';
import { AlertCircle, Code2, ExternalLink, LayoutGrid, Search, Zap } from 'lucide-react';
import { getUserById } from '../../services/UsersService.js';
import { searchDocuments } from '../../services/SearchService.js';

import LinkButton from '../../components/LinkButton.jsx';
import LoadingState from '../../components/LoadingState.jsx';

const STANDARD_KEYS = new Set(['name', 'title', 'url', 'description']);

function PlaygroundPage({ userId }) {
  const [apiKey, setApiKey] = useState('');
  const [loadingKey, setLoadingKey] = useState(true);
  const [query, setQuery] = useState('');
  const [lastQuery, setLastQuery] = useState('');
  const [results, setResults] = useState([]);
  const [hasSearched, setHasSearched] = useState(false);
  const [elapsedMs, setElapsedMs] = useState(null);
  const [isSearching, setIsSearching] = useState(false);
  const [error, setError] = useState('');
  const [viewMode, setViewMode] = useState('cards'); // 'cards' | 'json'

  useEffect(() => {
    if (!userId) return;

    const loadUserKey = async () => {
      setLoadingKey(true);
      try {
        const user = await getUserById(userId);
        setApiKey(user?.apiKey || '');
      } catch (err) {
        console.error('Error al obtener la API Key:', err);
      } finally {
        setLoadingKey(false);
      }
    };

    loadUserKey();
  }, [userId]);

  const handleSearch = async (event) => {
    event.preventDefault();
    setError('');

    const trimmed = query.trim();
    if (!trimmed) {
      setError('Ingresá al menos una palabra para buscar.');
      return;
    }

    if (!apiKey.trim()) {
      setError('Necesitás tener una API Key generada en "Mi cuenta" para consultar el buscador.');
      return;
    }

    setIsSearching(true);
    const startedAt = performance.now();

    try {
      const data = await searchDocuments(trimmed, apiKey.trim());
      setResults(Array.isArray(data) ? data : []);
      setElapsedMs(Math.round(performance.now() - startedAt));
      setLastQuery(trimmed);
      setHasSearched(true);
    } catch (err) {
      const msg =
        err.response?.data?.message ||
        err.message ||
        'No se pudo conectar con search-service.';
      setError(Array.isArray(msg) ? msg.join(' ') : msg);
    } finally {
      setIsSearching(false);
    }
  };

  if (loadingKey) {
    return (
      <LoadingState
        title="Cargando configuración del buscador..."
        subtitle="Preparando tu API Key para el Playground."
      />
    );
  }

  return (
    <section>
      <div className="section-header">
        <div>
          <h2 style={{ marginBottom: '4px' }}>Playground de Búsqueda</h2>
          <p className="welcome-text" style={{ margin: 0 }}>
            Probá en vivo las búsquedas por palabras clave sobre la última captura completada de
            tus sitios registrados, usando tu API Key contra el endpoint{' '}
            <code>GET /search</code>.
          </p>
        </div>
        <span className="badge badge-idle">
          <Zap size={13} />
          GET /search
        </span>
      </div>

      {!apiKey && (
        <div className="card" style={{ marginBottom: '18px' }}>
          <p className="welcome-text" style={{ marginBottom: '12px' }}>
            Todavía no tenés una API Key generada. Creala en <strong>Mi cuenta</strong> para poder
            probar búsquedas sobre tus sitios capturados.
          </p>
          <LinkButton location="/micuenta" buttonId="ir-micuenta" buttonText="Ir a Mi cuenta" />
        </div>
      )}

      <form className="card playground-search-box" onSubmit={handleSearch}>
        <div className="playground-input-row">
          <input
            type="search"
            placeholder="Ej: libros, becas, python, music..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <button type="submit" className="btn-primary" disabled={isSearching || !apiKey}>
            <Search size={16} />
            {isSearching ? 'Buscando...' : 'Buscar'}
          </button>
        </div>

        {error && (
          <div className="tester-alert tester-alert-error" style={{ marginTop: '12px' }}>
            <AlertCircle size={16} />
            <span>{error}</span>
          </div>
        )}
      </form>

      {hasSearched && (
        <div className="card" style={{ marginTop: '18px' }}>
          <div className="section-header">
            <h3 style={{ margin: 0 }}>
              {results.length} {results.length === 1 ? 'resultado' : 'resultados'}{' '}
              {elapsedMs !== null && (
                <span style={{ color: 'var(--text-muted)', fontWeight: 400, fontSize: '0.88rem' }}>
                  ({elapsedMs} ms)
                </span>
              )}
            </h3>

            <div className="view-toggle" role="group" aria-label="Modo de visualización">
              <button
                type="button"
                className={`toggle-btn ${viewMode === 'cards' ? 'active' : ''}`}
                onClick={() => setViewMode('cards')}
              >
                <LayoutGrid size={15} />
                Tarjetas
              </button>
              <button
                type="button"
                className={`toggle-btn ${viewMode === 'json' ? 'active' : ''}`}
                onClick={() => setViewMode('json')}
              >
                <Code2 size={15} />
                JSON
              </button>
            </div>
          </div>

          {results.length === 0 ? (
            <p className="welcome-text" style={{ margin: 0 }}>
              No se encontraron documentos que coincidan con "{lastQuery}" en el último snapshot
              completado de tus sitios.
            </p>
          ) : viewMode === 'json' ? (
            <pre className="code-viewer">{JSON.stringify(results, null, 2)}</pre>
          ) : (
            <div className="docs-cards-list">
              {results.map((doc, index) => {
                const title =
                  doc.name || doc.data?.name || doc.data?.title || `Resultado #${index + 1}`;
                const url = doc.url || doc.data?.url;
                const description = doc.description || doc.data?.description;
                const extraEntries = Object.entries(doc.data || {}).filter(
                  ([key, val]) => !STANDARD_KEYS.has(key) && val !== undefined && val !== '',
                );

                return (
                  <article key={doc._id || index} className="doc-item-card">
                    <div className="doc-item-header">
                      <h4>{title}</h4>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        {typeof doc.score === 'number' && (
                          <span className="badge badge-completed">
                            score: {doc.score.toFixed(2)}
                          </span>
                        )}
                        {url && /^https?:\/\//i.test(url) && (
                          <a
                            href={url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="doc-item-link"
                          >
                            Abrir
                            <ExternalLink size={13} />
                          </a>
                        )}
                      </div>
                    </div>

                    {url && <p className="doc-item-url">{url}</p>}
                    {description && <p className="doc-item-desc">{description}</p>}

                    {extraEntries.length > 0 && (
                      <div className="doc-item-extras">
                        {extraEntries.map(([key, val]) => (
                          <span key={key} className="doc-extra-pill">
                            <strong>{key}:</strong>{' '}
                            {typeof val === 'object' ? JSON.stringify(val) : String(val)}
                          </span>
                        ))}
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          )}
        </div>
      )}
    </section>
  );
}

export default PlaygroundPage;
