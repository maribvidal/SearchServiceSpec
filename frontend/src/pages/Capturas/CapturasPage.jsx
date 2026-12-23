import { useEffect, useMemo, useState } from 'react';
import { useParams } from 'react-router-dom';
import { Check, Code2, Copy, ExternalLink, GitCompare, LayoutGrid } from 'lucide-react';
import { getSiteById } from '../../services/SitesService.js';
import { getDocumentsBySnapshot, getSnapshotsBySite } from '../../services/SnapshotsService.js';
import { formatArgDate } from '../../utils/dateFormat.js';
import LoadingState from '../../components/LoadingState.jsx';

const STANDARD_KEYS = new Set(['name', 'title', 'url', 'description']);

const getDocKey = (doc) => {
  const url = doc.url || doc.data?.url || '';
  const name = doc.name || doc.data?.name || doc.data?.title || '';
  return `${url}::${name}`;
};

function CapturasPage() {
  const { siteId } = useParams();
  const [site, setSite] = useState(null);
  const [snapshots, setSnapshots] = useState([]);
  const [selectedSnapshotId, setSelectedSnapshotId] = useState(null);
  const [documents, setDocuments] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isDocsLoading, setIsDocsLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [viewMode, setViewMode] = useState('cards'); // 'cards' | 'json' | 'compare'

  // Estados para el comparador de capturas
  const [compareSnapshotId, setCompareSnapshotId] = useState('');
  const [compareDocuments, setCompareDocuments] = useState([]);
  const [isComparingLoading, setIsComparingLoading] = useState(false);
  const [diffFilter, setDiffFilter] = useState('all'); // 'all' | 'added' | 'removed' | 'modified'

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
          setIsDocsLoading(true);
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
      setIsDocsLoading(true);
      try {
        const docs = await getDocumentsBySnapshot(selectedSnapshotId);
        setDocuments(docs);
      } catch (error) {
        console.error('Error cargando documentos:', error);
      } finally {
        setIsDocsLoading(false);
      }
    };
    loadDocs();
  }, [selectedSnapshotId]);

  // Selecciona automáticamente la captura anterior al cambiar la captura principal
  useEffect(() => {
    if (snapshots.length < 2 || !selectedSnapshotId) {
      setCompareSnapshotId('');
      return;
    }

    const currentIndex = snapshots.findIndex((s) => s._id === selectedSnapshotId);
    const fallbackSnap =
      snapshots[currentIndex + 1] || snapshots.find((s) => s._id !== selectedSnapshotId);

    setCompareSnapshotId(fallbackSnap ? fallbackSnap._id : '');
  }, [snapshots, selectedSnapshotId]);

  // Carga los documentos de la captura base solo cuando está activo el modo 'compare'
  useEffect(() => {
    if (viewMode !== 'compare' || !compareSnapshotId) return;

    const loadCompareDocs = async () => {
      setIsComparingLoading(true);
      try {
        const docs = await getDocumentsBySnapshot(compareSnapshotId);
        setCompareDocuments(docs);
      } catch (error) {
        console.error('Error cargando documentos para comparar:', error);
      } finally {
        setIsComparingLoading(false);
      }
    };

    loadCompareDocs();
  }, [viewMode, compareSnapshotId]);

  const comparison = useMemo(() => {
    if (viewMode !== 'compare') {
      return { added: [], removed: [], modified: [], unchangedCount: 0 };
    }

    const baseMap = new Map(compareDocuments.map((doc) => [getDocKey(doc), doc]));
    const currentMap = new Map(documents.map((doc) => [getDocKey(doc), doc]));

    const added = [];
    const removed = [];
    const modified = [];
    let unchangedCount = 0;

    for (const [key, currDoc] of currentMap.entries()) {
      const prevDoc = baseMap.get(key);
      if (!prevDoc) {
        added.push(currDoc);
      } else if (
        (currDoc.description || '') !== (prevDoc.description || '') ||
        JSON.stringify(currDoc.data || {}) !== JSON.stringify(prevDoc.data || {})
      ) {
        modified.push({ current: currDoc, previous: prevDoc });
      } else {
        unchangedCount += 1;
      }
    }

    for (const [key, prevDoc] of baseMap.entries()) {
      if (!currentMap.has(key)) {
        removed.push(prevDoc);
      }
    }

    return { added, removed, modified, unchangedCount };
  }, [viewMode, documents, compareDocuments]);

  const extractedPayload = documents.map((doc) => doc.data);
  const canCopy = viewMode === 'json' && !isDocsLoading && documents.length > 0;

  const handleCopyAll = async () => {
    if (!canCopy) return;
    await navigator.clipboard.writeText(JSON.stringify(extractedPayload, null, 2));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (isLoading) {
    return (
      <LoadingState
        title="Cargando capturas..."
        subtitle="Recuperando el historial de snapshots del sitio."
      />
    );
  }

  return (
    <section>
      <div className="section-header">
        <h2>{site?.name || 'Sitio'} — Capturas</h2>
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
              <h3 style={{ margin: 0 }}>
                Información extraída{!isDocsLoading ? ` (${documents.length} documentos)` : ''}
              </h3>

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
                  <button
                    type="button"
                    className={`toggle-btn ${viewMode === 'compare' ? 'active' : ''}`}
                    onClick={() => setViewMode('compare')}
                    disabled={snapshots.length < 2}
                    title={
                      snapshots.length < 2
                        ? 'Necesitás al menos 2 capturas para comparar'
                        : 'Comparar contra otra captura'
                    }
                  >
                    <GitCompare size={15} />
                    Comparar
                  </button>
                </div>

                <button
                  type="button"
                  className={canCopy ? 'btn-primary' : ''}
                  onClick={handleCopyAll}
                  disabled={!canCopy}
                  title={
                    viewMode !== 'json'
                      ? 'Cambiá a la vista JSON para copiar el payload completo'
                      : 'Copiar JSON completo'
                  }
                >
                  {copied ? <Check size={15} /> : <Copy size={15} />}
                  {copied ? '¡Copiado!' : 'Copiar todo'}
                </button>
              </div>
            </div>

            {isDocsLoading ? (
              <LoadingState
                title="Cargando documentos..."
                subtitle="Obteniendo la información extraída de esta captura."
              />
            ) : viewMode === 'compare' ? (
              <div className="compare-container">
                <div className="compare-controls">
                  <label htmlFor="compare-select">
                    <strong>Comparar captura seleccionada contra:</strong>
                  </label>
                  <select
                    id="compare-select"
                    value={compareSnapshotId}
                    onChange={(e) => setCompareSnapshotId(e.target.value)}
                  >
                    {snapshots
                      .filter((s) => s._id !== selectedSnapshotId)
                      .map((snap) => (
                        <option key={snap._id} value={snap._id}>
                          {formatArgDate(snap.startedAt)} ({snap.status} — {snap.pagesVisited} págs.)
                        </option>
                      ))}
                  </select>
                </div>

                {isComparingLoading ? (
                  <LoadingState
                    title="Comparando capturas..."
                    subtitle="Cargando documentos de la captura base."
                  />
                ) : (
                  <>
                    <div className="compare-summary">
                      <button
                        type="button"
                        className={`compare-pill ${diffFilter === 'all' ? 'active' : ''}`}
                        onClick={() => setDiffFilter('all')}
                      >
                        Todos (
                        {comparison.added.length +
                          comparison.removed.length +
                          comparison.modified.length}
                        )
                      </button>
                      <button
                        type="button"
                        className={`compare-pill pill-added ${diffFilter === 'added' ? 'active' : ''}`}
                        onClick={() => setDiffFilter('added')}
                      >
                        + {comparison.added.length} agregados
                      </button>
                      <button
                        type="button"
                        className={`compare-pill pill-modified ${diffFilter === 'modified' ? 'active' : ''}`}
                        onClick={() => setDiffFilter('modified')}
                      >
                        ~ {comparison.modified.length} modificados
                      </button>
                      <button
                        type="button"
                        className={`compare-pill pill-removed ${diffFilter === 'removed' ? 'active' : ''}`}
                        onClick={() => setDiffFilter('removed')}
                      >
                        - {comparison.removed.length} eliminados
                      </button>
                      <span className="compare-unchanged">
                        = {comparison.unchangedCount} sin cambios
                      </span>
                    </div>

                    {comparison.added.length === 0 &&
                    comparison.removed.length === 0 &&
                    comparison.modified.length === 0 ? (
                      <p className="welcome-text" style={{ margin: 0 }}>
                        No hay diferencias entre ambas capturas.
                      </p>
                    ) : (
                      <div className="docs-cards-list">
                        {(diffFilter === 'all' || diffFilter === 'added') &&
                          comparison.added.map((doc, idx) => (
                            <article key={`add-${doc._id || idx}`} className="doc-item-card diff-added">
                              <div className="doc-item-header">
                                <h4>{doc.name || doc.data?.name || doc.data?.title || 'Sin título'}</h4>
                                <span className="badge badge-completed">Agregado</span>
                              </div>
                              {doc.url && <p className="doc-item-url">{doc.url}</p>}
                              {doc.description && <p className="doc-item-desc">{doc.description}</p>}
                            </article>
                          ))}

                        {(diffFilter === 'all' || diffFilter === 'modified') &&
                          comparison.modified.map(({ current, previous }, idx) => (
                            <article
                              key={`mod-${current._id || idx}`}
                              className="doc-item-card diff-modified"
                            >
                              <div className="doc-item-header">
                                <h4>
                                  {current.name ||
                                    current.data?.name ||
                                    current.data?.title ||
                                    'Sin título'}
                                </h4>
                                <span className="badge badge-running">Modificado</span>
                              </div>
                              {current.url && <p className="doc-item-url">{current.url}</p>}
                              {previous.description !== current.description ? (
                                <div className="diff-changes">
                                  <p className="diff-old">
                                    <strong>Antes:</strong> {previous.description || '—'}
                                  </p>
                                  <p className="diff-new">
                                    <strong>Ahora:</strong> {current.description || '—'}
                                  </p>
                                </div>
                              ) : (
                                <p className="doc-item-desc">
                                  Cambiaron campos adicionales en <code>data</code>.
                                </p>
                              )}
                            </article>
                          ))}

                        {(diffFilter === 'all' || diffFilter === 'removed') &&
                          comparison.removed.map((doc, idx) => (
                            <article
                              key={`rem-${doc._id || idx}`}
                              className="doc-item-card diff-removed"
                            >
                              <div className="doc-item-header">
                                <h4>{doc.name || doc.data?.name || doc.data?.title || 'Sin título'}</h4>
                                <span className="badge badge-failed">Eliminado</span>
                              </div>
                              {doc.url && <p className="doc-item-url">{doc.url}</p>}
                              {doc.description && <p className="doc-item-desc">{doc.description}</p>}
                            </article>
                          ))}
                      </div>
                    )}
                  </>
                )}
              </div>
            ) : documents.length === 0 ? (
              <p className="welcome-text" style={{ margin: 0 }}>
                Esta captura no extrajo documentos.
              </p>
            ) : viewMode === 'json' ? (
              <pre className="code-viewer">{JSON.stringify(extractedPayload, null, 2)}</pre>
            ) : (
              <div className="docs-cards-list">
                {documents.map((doc, index) => {
                  const title =
                    doc.name || doc.data?.name || doc.data?.title || `Documento #${index + 1}`;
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