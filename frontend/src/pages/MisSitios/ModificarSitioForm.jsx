function ModificarSitioForm({ handleSubmit, siteUpdateInfo, setSiteUpdateInfo }) {
  return (
    <form className="form-stack" onSubmit={handleSubmit}>
      <div className="form-group">
        <label htmlFor="depthlevel">Nivel de profundidad (Máximo 5):</label>
        <input
          type="number"
          id="depthlevel"
          name="depthlevel"
          value={siteUpdateInfo.depthlevel}
          min="1"
          max="5"
          onChange={(event) =>
            setSiteUpdateInfo({ ...siteUpdateInfo, depthlevel: event.target.value })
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
          value={siteUpdateInfo.captfreq}
          min="1"
          onChange={(event) =>
            setSiteUpdateInfo({ ...siteUpdateInfo, captfreq: event.target.value })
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
          value={siteUpdateInfo.docextr}
          onChange={(event) =>
            setSiteUpdateInfo({ ...siteUpdateInfo, docextr: event.target.value })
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
          value={siteUpdateInfo.pageres}
          onChange={(event) =>
            setSiteUpdateInfo({ ...siteUpdateInfo, pageres: event.target.value })
          }
        />
      </div>

      <div>
        <button type="submit" className="btn-primary">
          Guardar cambios
        </button>
      </div>
    </form>
  );
}

export default ModificarSitioForm;