import LinkButton from './LinkButton.jsx';

function SiteCard({ onDeleted, onEdit, site }) {
  return (
    <div className="card site-card">
      <div className="site-card-info">
        <h3>{site.name || site.nombre}</h3>
        <p className="site-card-url">({site.url})</p>
      </div>
      <div className="site-card-actions">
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
        <button className="btn-danger" onClick={() => onDeleted(site)}>Borrar sitio</button>
      </div>
    </div>
  );
}

export default SiteCard;