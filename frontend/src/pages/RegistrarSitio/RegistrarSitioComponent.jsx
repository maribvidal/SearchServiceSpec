import { useState } from 'react';
import { createSite } from '../../services/SitesService.js';
import { useNavigate } from 'react-router-dom';
import { validateJsFunction } from '../../utils/validators.js';

import RegistrarSitioForm from './RegistrarSitioForm';

function RegistrarSitioComponent({ userId }) {
    // Declarar un estado por cada input solicitado
    const [siteCreateInfo, setSiteCreateInfo] = useState({
        url: '',
        name: '',
        depthlevel: '',
        captfreq: '',
        docextr: '',
        pageres: ''
    });

    const navigate = useNavigate();

    // Esta función va a anular el submit del formulario
    const handleSubmit = async (event) => {
        event.preventDefault();

        try {
            // Client-side validation
            validateJsFunction(siteCreateInfo.docextr, 'documentExtractor');
            if (siteCreateInfo.pageres.trim() !== '') {
                validateJsFunction(siteCreateInfo.pageres, 'pageResolver');
            }
            
            // Juntar todos los datos que se van a enviar en un solo objeto
            const siteData = {
                name: siteCreateInfo.name,
                url: siteCreateInfo.url,
                depthlevel: siteCreateInfo.depthlevel,
                captfreq: siteCreateInfo.captfreq,
                docextr: siteCreateInfo.docextr,
            }
            if (siteCreateInfo.pageres != '')
                siteData.pageres = siteCreateInfo.pageres

            console.log("Datos listos para enviar a Nest.js:", siteData);

            const data = await createSite(siteData, userId)
            console.log(' > Se pudo crear la página con éxito: ', data)
            navigate('/');
        } catch ({ name, message }) {
            alert(` > Hubo un error de tipo ${name} al crear el sitio: \n${message}`)
        }
    }

    return (
        <div className="siteform">
            <RegistrarSitioForm handleSubmit={handleSubmit} siteCreateInfo={siteCreateInfo} setSiteCreateInfo={setSiteCreateInfo} />
        </div>
    )
}

export default RegistrarSitioComponent;