import { useEffect, useState } from 'react';
import { getUserById, regenerateApiKey } from '../../services/UsersService.js';
import Modal from '../../components/Modal.jsx';
import Popup from '../../components/Popup.jsx';

function MiCuentaPage({ userId }) {
  const [userData, setUserData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [showKey, setShowKey] = useState(false);
  const [confirmRegenerate, setConfirmRegenerate] = useState(false);
  const [feedback, setFeedback] = useState('');

  useEffect(() => {
    if (!userId) return;

    const fetchUser = async () => {
      setIsLoading(true);
      try {
        const data = await getUserById(userId);
        setUserData(data);
      // eslint-disable-next-line no-unused-vars
      } catch (error) {
        setFeedback('No se pudo cargar la información de tu cuenta.');
      } finally {
        setIsLoading(false);
      }
    };

    fetchUser();
  }, [userId]);

  const handleCopyKey = async () => {
    if (!userData?.apiKey) return;
    await navigator.clipboard.writeText(userData.apiKey);
    setFeedback('API Key copiada al portapapeles.');
  };

  const handleRegenerate = async () => {
    try {
      const { apiKey } = await regenerateApiKey(userId);
      setUserData((prev) => ({ ...prev, apiKey }));
      setConfirmRegenerate(false);
      setShowKey(true);
      setFeedback('Se generó una nueva API Key.');
    // eslint-disable-next-line no-unused-vars
    } catch (error) {
      setFeedback('Error al intentar regenerar la API Key.');
    }
  };

  if (isLoading) return <h2>Cargando información de tu cuenta...</h2>;
  if (!userData) return <h2>No se encontró la información del usuario.</h2>;

  return (
    <section>
      <h2>Mi cuenta</h2>

      <div>
        <p><strong>Nombre:</strong> {userData.name}</p>
        <p><strong>Email:</strong> {userData.email}</p>
      </div>

      <hr />

      <div>
        <h3>API Key para búsquedas externas</h3>
        <p>
          Usá esta clave en el header <code>Authorization</code> cuando consultes el endpoint de búsqueda.
        </p>

        <div style={{ display: 'flex', gap: '8px', alignItems: 'center', marginBottom: '12px' }}>
          <input
            type={showKey ? 'text' : 'password'}
            readOnly
            value={userData.apiKey || 'Sin API Key generada'}
            style={{ width: '320px', padding: '6px' }}
          />
          <button onClick={() => setShowKey((prev) => !prev)}>
            {showKey ? 'Ocultar' : 'Mostrar'}
          </button>
          <button onClick={handleCopyKey} disabled={!userData.apiKey}>
            Copiar
          </button>
        </div>

        <button onClick={() => setConfirmRegenerate(true)}>
          Regenerar API Key
        </button>
      </div>

      <div style={{ marginTop: '20px' }}>
        <h4>Ejemplo de uso</h4>
        <pre style={{ background: '#f4f4f4', padding: '10px', borderRadius: '6px' }}>
          {`GET http://localhost:3002/search?q=palabra1+palabra2\nAuthorization: ${userData.apiKey || '<TU_API_KEY>'}`}
        </pre>
      </div>

      <Modal isOpen={confirmRegenerate} onClose={() => setConfirmRegenerate(false)}>
        <h3>¿Regenerar API Key?</h3>
        <p>
          La clave actual dejará de funcionar de inmediato en cualquier aplicación externa que la esté usando.
        </p>
        <div style={{ display: 'flex', gap: '10px', marginTop: '12px' }}>
          <button onClick={handleRegenerate}>Regenerar</button>
          <button onClick={() => setConfirmRegenerate(false)}>Cancelar</button>
        </div>
      </Modal>

      <Popup message={feedback} isVisible={feedback !== ''} onClose={() => setFeedback('')} />
    </section>
  );
}

export default MiCuentaPage;