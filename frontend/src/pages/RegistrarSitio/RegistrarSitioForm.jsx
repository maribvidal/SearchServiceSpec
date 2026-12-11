function RegistrarSitioForm({ handleSubmit, siteCreateInfo, setSiteCreateInfo }) {
  return (
    <form className="card form-stack" onSubmit={handleSubmit}>
      <div className="form-group">
        <label htmlFor="siteurl">URL del sitio:</label>
        <input
          type="text"
          id="siteurl"
          name="siteurl"
          placeholder="https://ejemplo.com/"
          value={siteCreateInfo.url}
          onChange={(event) =>
            setSiteCreateInfo({ ...siteCreateInfo, url: event.target.value })
          }
          required
        />
      </div>

      <div className="form-group">
        <label htmlFor="sitename">Nombre del sitio:</label>
        <input
          type="text"
          id="sitename"
          name="sitename"
          value={siteCreateInfo.name}
          onChange={(event) =>
            setSiteCreateInfo({ ...siteCreateInfo, name: event.target.value })
          }
          required
        />
      </div>

      <div className="form-group">
        <label htmlFor="depthlevel">Nivel de profundidad (Máximo 5):</label>
        <input
          type="number"
          id="depthlevel"
          name="depthlevel"
          value={siteCreateInfo.depthlevel}
          min="1"
          max="5"
          onChange={(event) =>
            setSiteCreateInfo({ ...siteCreateInfo, depthlevel: event.target.value })
          }
          required
        />
      </div>

      <div className="form-group">
        <label htmlFor="captfreq">Frecuencia de captura (Minutos):</label>
        <input
          type="number"
          id="captfreq"
          name="captfreq"
          value={siteCreateInfo.captfreq}
          min="1"
          onChange={(event) =>
            setSiteCreateInfo({ ...siteCreateInfo, captfreq: event.target.value })
          }
          required
        />
      </div>

      <div className="form-group">
        <label htmlFor="docextr">Document extractor (Script):</label>
        <textarea
          id="docextr"
          name="docextr"
          className="code-input"
          rows="6"
          value={siteCreateInfo.docextr}
          onChange={(event) =>
            setSiteCreateInfo({ ...siteCreateInfo, docextr: event.target.value })
          }
          required
        />
      </div>

      <div className="form-group">
        <label htmlFor="pageres">Page resolver (Script) (Opcional):</label>
        <textarea
          id="pageres"
          name="pageres"
          className="code-input"
          rows="5"
          value={siteCreateInfo.pageres}
          onChange={(event) =>
            setSiteCreateInfo({ ...siteCreateInfo, pageres: event.target.value })
          }
        />
      </div>

      <div>
        <button type="submit" className="btn-primary">
          Guardar sitio
        </button>
      </div>
    </form>
  );
}

export default RegistrarSitioForm;