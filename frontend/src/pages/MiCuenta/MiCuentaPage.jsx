import { useEffect, useState } from 'react';
import { getUserById, regenerateApiKey } from '../../services/UsersService.js';

import Modal from '../../components/Modal.jsx';
import Popup from '../../components/Popup.jsx';
import LoadingState from '../../components/LoadingState.jsx';

const SEARCH_SERVICE_URL = import.meta.env.VITE_SEARCH_SERVICE_URL

function MiCuentaPage({ userId }) {
  const [userData, setUserData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [showKey, setShowKey] = useState(false);
  const [confirmRegenerate, setConfirmRegenerate] = useState(false);
  const [isRegenerating, setIsRegenerating] = useState(false);
  const [feedback, setFeedback] = useState({ message: '', type: 'error' });

  useEffect(() => {
    if (!userId) return;

    const fetchUser = async () => {
      setIsLoading(true);
      try {
        const data = await getUserById(userId);
        setUserData(data);
      } catch {
        setFeedback({
          message: 'No se pudo cargar la información de tu cuenta.',
          type: 'error',
        });
      } finally {
        setIsLoading(false);
      }
    };

    fetchUser();
  }, [userId]);

  const handleCopyKey = async () => {
    if (!userData?.apiKey) return;
    await navigator.clipboard.writeText(userData.apiKey);
    setFeedback({ message: 'API Key copiada al portapapeles.', type: 'success' });
  };

  const handleRegenerate = async () => {
    if (isRegenerating) return;
    setIsRegenerating(true);
    try {
      const { apiKey } = await regenerateApiKey(userId);
      setUserData((prev) => ({ ...prev, apiKey }));
      setConfirmRegenerate(false);
      setShowKey(true);
      setFeedback({ message: 'Se generó una nueva API Key.', type: 'success' });
    } catch {
      setFeedback({
        message: 'Error al intentar regenerar la API Key.',
        type: 'error',
      });
    } finally {
      setIsRegenerating(false);
    }
  };

  if (isLoading) {
    return (
      <LoadingState
        title="Cargando tu cuenta..."
        subtitle="Obteniendo tu perfil y API Key."
      />
    );
  }
  if (!userData) return <h2>No se encontró la información del usuario.</h2>;

  return (
    <section>
      <div className="section-header">
        <h2>Mi cuenta</h2>
      </div>

      <div className="card" style={{ marginBottom: '20px' }}>
        <p style={{ margin: '0 0 8px' }}>
          <strong>Nombre:</strong> {userData.name}
        </p>
        <p style={{ margin: 0 }}>
          <strong>Email:</strong> {userData.email}
        </p>
      </div>

      <div className="card">
        <h3 style={{ marginTop: 0 }}>API Key para búsquedas externas</h3>
        <p className="welcome-text" style={{ marginBottom: '14px' }}>
          Usá esta clave en el header <code>Authorization</code> cuando consultes el endpoint de
          búsqueda.
        </p>

        <div className="apikey-row">
          <input
            type="text"
            readOnly
            className="apikey-input"
            value={
              !userData.apiKey
                ? 'Sin API Key generada'
                : showKey
                  ? userData.apiKey
                  : '•'.repeat(userData.apiKey.length)
            }
          />
          <button type="button" onClick={() => setShowKey((prev) => !prev)}>
            {showKey ? 'Ocultar' : 'Mostrar'}
          </button>
          <button
            type="button"
            className="btn-primary"
            onClick={handleCopyKey}
            disabled={!userData.apiKey}
          >
            Copiar
          </button>
          <button
            type="button"
            className="btn-danger"
            onClick={() => setConfirmRegenerate(true)}
          >
            Regenerar API Key
          </button>
        </div>

        <div style={{ marginTop: '22px' }}>
          <h4 style={{ margin: '0 0 8px' }}>Ejemplo de uso</h4>
          <pre className="code-viewer">
            {`GET ${SEARCH_SERVICE_URL}/search?q=palabra1+palabra2\nAuthorization: <TU_API_KEY>`}
          </pre>
        </div>
      </div>

      <Modal isOpen={confirmRegenerate} onClose={() => setConfirmRegenerate(false)}>
        <h3>¿Regenerar API Key?</h3>
        <p>
          La clave actual dejará de funcionar de inmediato en cualquier aplicación externa que la
          esté usando.
        </p>
        <div style={{ display: 'flex', gap: '10px', marginTop: '14px' }}>
          <button type="button" className="btn-danger" onClick={handleRegenerate} disabled={isRegenerating}>
            Sí, regenerar
          </button>
          <button type="button" onClick={() => setConfirmRegenerate(false)} disabled={isRegenerating}>
            Cancelar
          </button>
        </div>
      </Modal>

      <Popup
        message={feedback.message}
        type={feedback.type}
        isVisible={feedback.message !== ''}
        onClose={() => setFeedback({ message: '', type: 'error' })}
      />
    </section>
  );
}

export default MiCuentaPage;