import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { getSiteById } from '../../services/SitesService.js';
import { getSnapshotsBySite } from '../../services/SnapshotsService.js';
import { formatArgDate } from '../../utils/dateFormat.js';

import LoadingState from '../../components/LoadingState.jsx';

const ITEMS_PER_PAGE = 8;

function MonitorearAccesoPage() {
  const { siteId } = useParams();
  const [site, setSite] = useState(null);
  const [snapshots, setSnapshots] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);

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
        setCurrentPage(1);
      } catch (error) {
        console.error('Error cargando monitoreo:', error);
      } finally {
        setIsLoading(false);
      }
    };
    loadData();
  }, [siteId]);

  if (isLoading) {
    return (
      <LoadingState
        title="Cargando monitoreo..."
        subtitle="Consultando el estado del crawler y el historial de ejecuciones."
      />
    );
  }

  const crawlStatus = site?.crawlStatus || 'idle';
  const totalPages = Math.max(1, Math.ceil(snapshots.length / ITEMS_PER_PAGE));
  const paginatedSnapshots = snapshots.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE,
  );

  return (
    <section>
      <div className="section-header">
        <h2>Monitorear acceso — {site?.name}</h2>
      </div>

      <div className="card" style={{ marginBottom: '24px' }}>
        <p style={{ margin: '0 0 8px' }}>
          <strong>URL:</strong> {site?.url}
        </p>
        <p style={{ margin: '0 0 8px' }}>
          <strong>Estado actual del crawler:</strong>{' '}
          <span className={`badge badge-${crawlStatus}`}>{crawlStatus}</span>
        </p>
        <p style={{ margin: '0 0 8px' }}>
          <strong>Frecuencia configurada:</strong> cada {site?.captureFrequency} minuto(s)
        </p>
        <p style={{ margin: 0 }}>
          <strong>Última captura:</strong>{' '}
          {site?.lastCrawledAt
            ? formatArgDate(site.lastCrawledAt)
            : 'Nunca'}
        </p>
      </div>

      <h3>Historial de ejecuciones</h3>
      {snapshots.length === 0 ? (
        <div className="card">
          <p style={{ margin: 0 }}>Sin ejecuciones registradas todavía.</p>
        </div>
      ) : (
        <>
          <table className="data-table">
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
              {paginatedSnapshots.map((snap) => (
                <tr key={snap._id}>
                  <td>{formatArgDate(snap.startedAt)}</td>
                  <td>
                    {snap.finishedAt
                      ? formatArgDate(snap.finishedAt)
                      : 'En curso'}
                  </td>
                  <td>
                    <span className={`badge badge-${snap.status}`}>{snap.status}</span>
                  </td>
                  <td>{snap.pagesVisited}</td>
                  <td>{snap.errorMessage || 'OK'}</td>
                </tr>
              ))}
            </tbody>
          </table>

          {totalPages > 1 && (
            <div className="pagination">
              <button
                type="button"
                disabled={currentPage === 1}
                onClick={() => setCurrentPage((p) => p - 1)}
              >
                Anterior
              </button>
              <span>
                {currentPage} / {totalPages}
              </span>
              <button
                type="button"
                disabled={currentPage === totalPages}
                onClick={() => setCurrentPage((p) => p + 1)}
              >
                Siguiente
              </button>
            </div>
          )}
        </>
      )}
    </section>
  );
}

export default MonitorearAccesoPage;