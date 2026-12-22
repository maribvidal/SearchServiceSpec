import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { Check, Code2, Copy, ExternalLink, LayoutGrid } from 'lucide-react';
import { getSiteById } from '../../services/SitesService.js';
import { getDocumentsBySnapshot, getSnapshotsBySite } from '../../services/SnapshotsService.js';
import { formatArgDate } from '../../utils/dateFormat.js';
import LinkButton from '../../components/LinkButton.jsx';

const STANDARD_KEYS = new Set(['name', 'title', 'url', 'description']);

function CapturasPage() {
  const { siteId } = useParams();
  const [site, setSite] = useState(null);
  const [snapshots, setSnapshots] = useState([]);
  const [selectedSnapshotId, setSelectedSnapshotId] = useState(null);
  const [documents, setDocuments] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [copied, setCopied] = useState(false);
  const [viewMode, setViewMode] = useState('cards'); // 'cards' | 'json'

  useEffect(() => {
    const loadInitial = async () => {
      setIsLoading(true);
      try {
        const [siteData, snapshotsData] = await Promise.all([
          getSiteById(siteId),
          getSnapshotsBySite(siteId),
        ]);
        setSite(siteData);
        setSnapshots(snapshotsData);
        if (snapshotsData.length > 0) {
          setSelectedSnapshotId(snapshotsData[0]._id);
        }
      } catch (error) {
        console.error('Error cargando capturas:', error);
      } finally {
        setIsLoading(false);
      }
    };
    loadInitial();
  }, [siteId]);

  useEffect(() => {
    if (!selectedSnapshotId) return;

    const loadDocs = async () => {
      try {
        const docs = await getDocumentsBySnapshot(selectedSnapshotId);
        setDocuments(docs);
      } catch (error) {
        console.error('Error cargando documentos:', error);
      }
    };
    loadDocs();
  }, [selectedSnapshotId]);

  const extractedPayload = documents.map((doc) => doc.data);

  const handleCopyAll = async () => {
    await navigator.clipboard.writeText(JSON.stringify(extractedPayload, null, 2));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (isLoading) return <h2>Cargando capturas...</h2>;

  return (
    <section>
      <div className="section-header">
        <h2>{site?.name || 'Sitio'} — Capturas</h2>
        <LinkButton location="/" buttonId="volver-sitios" buttonText="Volver a Mis sitios" />
      </div>

      {snapshots.length === 0 ? (
        <div className="card">
          <p>
            Todavía no hay capturas registradas para este sitio. Esperá a que el crawler ejecute su
            primer ciclo.
          </p>
        </div>
      ) : (
        <div className="capturas-layout">
          {/* Columna izquierda: Capturas */}
          <div className="card capturas-sidebar">
            <h3 style={{ margin: '0 0 8px' }}>Capturas</h3>
            {snapshots.map((snap) => (
              <button
                key={snap._id}
                type="button"
                onClick={() => setSelectedSnapshotId(snap._id)}
                className={`snapshot-btn ${snap._id === selectedSnapshotId ? 'active' : ''}`}
              >
                <div>{formatArgDate(snap.startedAt)}</div>
                <div
                  style={{
                    marginTop: '4px',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                  }}
                >
                  <span className={`badge badge-${snap.status}`}>{snap.status}</span>
                  <small>{snap.pagesVisited} págs.</small>
                </div>
              </button>
            ))}
          </div>

          {/* Columna derecha: Información extraída */}
          <div className="card">
            <div className="section-header">
              <h3 style={{ margin: 0 }}>Información extraída ({documents.length} documentos)</h3>

              <div className="capturas-toolbar">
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

                <button
                  type="button"
                  className="btn-primary"
                  onClick={handleCopyAll}
                  disabled={documents.length === 0}
                >
                  {copied ? <Check size={15} /> : <Copy size={15} />}
                  {copied ? '¡Copiado!' : 'Copiar todo'}
                </button>
              </div>
            </div>

            {documents.length === 0 ? (
              <p className="welcome-text" style={{ margin: 0 }}>
                Esta captura no extrajo documentos.
              </p>
            ) : viewMode === 'json' ? (
              <pre className="code-viewer">{JSON.stringify(extractedPayload, null, 2)}</pre>
            ) : (
              <div className="docs-cards-list">
                {documents.map((doc, index) => {
                  const title = doc.name || doc.data?.name || doc.data?.title || `Documento #${index + 1}`;
                  const url = doc.url || doc.data?.url;
                  const description = doc.description || doc.data?.description;
                  const extraEntries = Object.entries(doc.data || {}).filter(
                    ([key, val]) => !STANDARD_KEYS.has(key) && val !== undefined && val !== '',
                  );

                  return (
                    <article key={doc._id || index} className="doc-item-card">
                      <div className="doc-item-header">
                        <h4>{title}</h4>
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
        </div>
      )}
    </section>
  );
}

export default CapturasPage;