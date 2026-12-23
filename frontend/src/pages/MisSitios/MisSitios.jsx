import { useState, useEffect } from 'react';
import { getSitesByUser } from '../../services/UsersService.js';
import { updateSite, deleteSite } from '../../services/SitesService.js';
import { validateJsFunction } from '../../utils/validators.js';

import SiteCard from '../../components/SiteCard';
import Modal from '../../components/Modal.jsx';
import ModificarSitioForm from './ModificarSitioForm.jsx';
import Popup from '../../components/Popup.jsx';
import LoadingState from '../../components/LoadingState.jsx';

const ITEMS_PER_PAGE = 4;

function MisSitios({ userId }) {
  const [sites, setSites] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [editingSite, setEditingSite] = useState(null);
  const [deletingSite, setDeletingSite] = useState(null);
  const [siteUpdateInfo, setSiteUpdateInfo] = useState({
    depthlevel: '',
    captfreq: '',
    docextr: '',
    pageres: '',
  });
  const [msjError, setMsjError] = useState('');

  useEffect(() => {
    if (!userId) return;

    const fetchSites = async () => {
      setIsLoading(true);
      try {
        const data = await getSitesByUser(userId);
        setSites(data);
        setCurrentPage(1);
      } catch (error) {
        console.error('No se pudieron cargar los sitios: ', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchSites();
  }, [userId]);

  const handleStartEdit = (site) => {
    setEditingSite({
      id: site._id,
      name: site.name,
      url: site.url,
    });
    setSiteUpdateInfo({
      depthlevel: site.depthLevel || '',
      captfreq: site.captureFrequency || '',
      docextr: site.documentExtractor || '',
      pageres: site.pageResolver || '',
    });
  };

  const handleUpdateSubmit = async (event) => {
    event.preventDefault();

    try {
      validateJsFunction(siteUpdateInfo.docextr, 'documentExtractor');
      if (siteUpdateInfo.pageres.trim() !== '') {
        validateJsFunction(siteUpdateInfo.pageres, 'pageResolver');
      }

      const datosActualizados = {
        depthLevel: parseInt(siteUpdateInfo.depthlevel, 10),
        captureFrequency: parseInt(siteUpdateInfo.captfreq, 10),
        documentExtractor: siteUpdateInfo.docextr,
        pageResolver: siteUpdateInfo.pageres,
      };

      await updateSite(editingSite.id, datosActualizados);

      setSites(
        sites.map((site) =>
          site._id === editingSite.id ? { ...site, ...datosActualizados } : site,
        ),
      );

      setEditingSite(null);
    } catch (error) {
      setMsjError(error.message);
    }
  };

  const handleDeletingSite = (site) => {
    setDeletingSite({
      id: site._id,
      name: site.name,
    });
  };

  const finishDeletingSite = async (siteId) => {
    try {
      await deleteSite(siteId);

      const updatedSites = sites.filter((site) => site._id !== siteId);
      setSites(updatedSites);

      const newTotalPages = Math.max(1, Math.ceil(updatedSites.length / ITEMS_PER_PAGE));
      if (currentPage > newTotalPages) {
        setCurrentPage(newTotalPages);
      }

      setDeletingSite(null);
    } catch {
      setMsjError('No se pudo eliminar el sitio en el servidor.');
    }
  };

  if (isLoading) {
    return (
      <LoadingState
        title="Cargando tus sitios..."
        subtitle="Consultando los dominios configurados."
      />
    );
  }

  if (sites.length === 0) return <h2>Todavía no tienes sitios registrados...</h2>;

  const totalPages = Math.max(1, Math.ceil(sites.length / ITEMS_PER_PAGE));
  const paginatedSites = sites.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE,
  );

  return (
    <section>
      <div className="section-header">
        <h2>Mis Sitios Configurados</h2>
      </div>

      <div className="sites-list">
        {paginatedSites.map((site) => (
          <SiteCard
            key={site._id}
            site={site}
            onDeleted={handleDeletingSite}
            onEdit={handleStartEdit}
          />
        ))}
      </div>

      {totalPages > 1 && (
        <div className="pagination">
          <button
            disabled={currentPage === 1}
            onClick={() => setCurrentPage((p) => p - 1)}
          >
            Anterior
          </button>
          <span>
            {currentPage} / {totalPages}
          </span>
          <button
            disabled={currentPage === totalPages}
            onClick={() => setCurrentPage((p) => p + 1)}
          >
            Siguiente
          </button>
        </div>
      )}

      {/* Modal para editar un sitio */}
      <Modal isOpen={!!editingSite} onClose={() => setEditingSite(null)} className="modal-wide">
        <h3>Modificar: {editingSite?.name}</h3>
        <ModificarSitioForm
          handleSubmit={handleUpdateSubmit}
          siteUpdateInfo={siteUpdateInfo}
          setSiteUpdateInfo={setSiteUpdateInfo}
          siteUrl={editingSite?.url}
        />
      </Modal>

      {/* Modal para borrar un sitio */}
      <Modal isOpen={!!deletingSite?.id} onClose={() => setDeletingSite(null)}>
        <h3>¿Estás seguro de borrar el sitio {deletingSite?.name}?</h3>
        <div style={{ display: 'flex', gap: '10px', marginTop: '14px' }}>
          <button
            className="btn-danger"
            onClick={() => finishDeletingSite(deletingSite.id)}
          >
            Sí, borrar
          </button>
          <button onClick={() => setDeletingSite(null)}>Cancelar</button>
        </div>
      </Modal>

      <Popup
        message={msjError}
        isVisible={msjError !== ''}
        onClose={() => setMsjError('')}
      />
    </section>
  );
}

export default MisSitios;