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
          setSelectedSnapshotId(snapshotsData._id);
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
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h2>{site?.name || 'Sitio'} — Capturas</h2>
        <LinkButton location="/" buttonId="volver-sitios" buttonText="Volver a Mis sitios" />
      </div>

      {snapshots.length === 0 ? (
        <p>Todavía no hay capturas registradas para este sitio. Esperá a que el crawler ejecute su primer ciclo.</p>
      ) : (
        <div style={{ display: 'flex', gap: '24px', marginTop: '16px', alignItems: 'flex-start' }}>
          {/* Columna izquierda: Capturas */}
          <div style={{ minWidth: '220px' }}>
            <h3>Capturas</h3>
            <ul style={{ listStyle: 'none', padding: 0 }}>
              {snapshots.map((snap) => (
                <li key={snap._id} style={{ marginBottom: '8px' }}>
                  <button
                    onClick={() => setSelectedSnapshotId(snap._id)}
                    style={{
                      width: '100%',
                      textAlign: 'left',
                      fontWeight: snap._id === selectedSnapshotId ? 'bold' : 'normal',
                      padding: '8px',
                    }}
                  >
                    {new Date(snap.startedAt).toLocaleString('es-AR')}
                    <br />
                    <small>Estado: {snap.status} ({snap.pagesVisited} págs.)</small>
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Columna derecha: Información extraída */}
          <div style={{ flex: 1 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3>Información extraída ({documents.length} documentos)</h3>
              <button onClick={handleCopyAll} disabled={documents.length === 0}>
                {copied ? '¡Copiado!' : 'Copiar todo'}
              </button>
            </div>

            <pre
              style={{
                background: '#f4f4f4',
                padding: '12px',
                borderRadius: '6px',
                maxHeight: '500px',
                overflow: 'auto',
                textAlign: 'left',
              }}
            >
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