import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { getSiteById } from '../../services/SitesService.js';
import { getSnapshotsBySite } from '../../services/SnapshotsService.js';
import LinkButton from '../../components/LinkButton.jsx';

function MonitorearAccesoPage() {
  const { siteId } = useParams();
  const [site, setSite] = useState(null);
  const [snapshots, setSnapshots] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      setIsLoading(true);
      try {
        const [siteData, snapshotsData] = await Promise.all([
          getSiteById(siteId),
          getSnapshotsBySite(siteId),
        ]);
        setSite(siteData);
        setSnapshots(snapshotsData);
      } catch (error) {
        console.error('Error cargando monitoreo:', error);
      } finally {
        setIsLoading(false);
      }
    };
    loadData();
  }, [siteId]);

  if (isLoading) return <h2>Cargando monitoreo...</h2>;

  return (
    <section>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h2>Monitorear acceso — {site?.name}</h2>
        <LinkButton location="/" buttonId="volver-sitios" buttonText="Volver a Mis sitios" />
      </div>

      <div style={{ margin: '16px 0', padding: '12px', border: '1px solid #ccc', borderRadius: '6px' }}>
        <p><strong>URL:</strong> {site?.url}</p>
        <p><strong>Estado actual del crawler:</strong> {site?.crawlStatus || 'idle'}</p>
        <p><strong>Frecuencia configurada:</strong> cada {site?.captureFrequency} minuto(s)</p>
        <p>
          <strong>Última captura:</strong>{' '}
          {site?.lastCrawledAt ? new Date(site.lastCrawledAt).toLocaleString('es-AR') : 'Nunca'}
        </p>
      </div>

      <h3>Historial de ejecuciones</h3>
      {snapshots.length === 0 ? (
        <p>Sin ejecuciones registradas todavía.</p>
      ) : (
        <table border="1" cellPadding="8" style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr>
              <th>Inicio</th>
              <th>Fin</th>
              <th>Estado</th>
              <th>Páginas visitadas</th>
              <th>Detalle / Error</th>
            </tr>
          </thead>
          <tbody>
            {snapshots.map((snap) => (
              <tr key={snap._id}>
                <td>{new Date(snap.startedAt).toLocaleString('es-AR')}</td>
                <td>{snap.finishedAt ? new Date(snap.finishedAt).toLocaleString('es-AR') : 'En curso'}</td>
                <td>{snap.status}</td>
                <td>{snap.pagesVisited}</td>
                <td>{snap.errorMessage || 'OK'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </section>
  );
}

export default MonitorearAccesoPage;