import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { getSiteById } from '../../services/SitesService.js';
import { getDocumentsBySnapshot, getSnapshotsBySite } from '../../services/SnapshotsService.js';
import LinkButton from '../../components/LinkButton.jsx';

function CapturasPage() {
  const { siteId } = useParams();
  const [site, setSite] = useState(null);
  const [snapshots, setSnapshots] = useState([]);
  const [selectedSnapshotId, setSelectedSnapshotId] = useState(null);
  const [documents, setDocuments] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [copied, setCopied] = useState(false);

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
                <div>{new Date(snap.startedAt).toLocaleString('es-AR')}</div>
                <div style={{ marginTop: '4px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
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
              <button
                type="button"
                className="btn-primary"
                onClick={handleCopyAll}
                disabled={documents.length === 0}
              >
                {copied ? '¡Copiado!' : 'Copiar todo'}
              </button>
            </div>

            <pre className="code-viewer">
              {documents.length > 0
                ? JSON.stringify(extractedPayload, null, 2)
                : 'Esta captura no extrajo documentos.'}
            </pre>
          </div>
        </div>
      )}
    </section>
  );
}

export default CapturasPage;