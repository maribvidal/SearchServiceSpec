import { useState } from 'react';
import { createSite } from '../../services/SitesService.js';
import { useNavigate } from 'react-router-dom';
import { validateJsFunction } from '../../utils/validators.js';

import RegistrarSitioForm from './RegistrarSitioForm';
import Popup from '../../components/Popup.jsx';

function RegistrarSitioComponent() {
  const [siteCreateInfo, setSiteCreateInfo] = useState({
    url: '',
    name: '',
    depthlevel: '',
    captfreq: '',
    docextr: '',
    pageres: '',
  });
  const [errorMessage, setErrorMessage] = useState('');

  const navigate = useNavigate();

  const handleSubmit = async (event) => {
    event.preventDefault();

    try {
      validateJsFunction(siteCreateInfo.docextr, 'documentExtractor');
      if (siteCreateInfo.pageres.trim() !== '') {
        validateJsFunction(siteCreateInfo.pageres, 'pageResolver');
      }

      const siteData = {
        name: siteCreateInfo.name,
        url: siteCreateInfo.url,
        depthlevel: siteCreateInfo.depthlevel,
        captfreq: siteCreateInfo.captfreq,
        docextr: siteCreateInfo.docextr,
      };
      if (siteCreateInfo.pageres !== '') {
        siteData.pageres = siteCreateInfo.pageres;
      }

      await createSite(siteData);
      navigate('/');
    } catch (error) {
      const detail =
        error?.response?.data?.message ||
        error?.message ||
        'Ocurrió un error inesperado al crear el sitio.';
      const msg = Array.isArray(detail) ? detail.join(' · ') : detail;
      setErrorMessage(msg);
    }
  };

  return (
    <div className="siteform">
      <RegistrarSitioForm
        handleSubmit={handleSubmit}
        siteCreateInfo={siteCreateInfo}
        setSiteCreateInfo={setSiteCreateInfo}
      />

      <Popup
        message={errorMessage}
        type="error"
        isVisible={errorMessage !== ''}
        onClose={() => setErrorMessage('')}
      />
    </div>
  );
}

export default RegistrarSitioComponent;