import LinkButton from './LinkButton.jsx';

function SiteCard({ onDeleted, onEdit, site }) {
  return (
    <div style={{ border: '1px solid gray', margin: '10px', padding: '10px' }}>
      <div id="siteinfo">
        <h3>{site.name || site.nombre}</h3>
        <p><strong>URL:</strong> {site.url}</p>
      </div>
      <div id="sitebuttons" style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
        <LinkButton
          location={`/sitios/${site._id}/capturas`}
          buttonId={`capturas-${site._id}`}
          buttonText="Navegar capturas"
        />
        <LinkButton
          location={`/sitios/${site._id}/monitoreo`}
          buttonId={`monitoreo-${site._id}`}
          buttonText="Monitorear acceso"
        />
        <button onClick={() => onEdit(site)}>Modificar sitio</button>
        <button onClick={() => onDeleted(site)}>Borrar sitio</button>
      </div>
    </div>
  );
}

export default SiteCard;
