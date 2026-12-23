import { Save } from 'lucide-react';
import AiScriptGenerator from '../../components/AiScriptGenerator.jsx';
import CodeEditor from '../../components/CodeEditor.jsx';
import ExtractorTester from '../../components/ExtractorTester.jsx';

function ModificarSitioForm({ handleSubmit, siteUpdateInfo, setSiteUpdateInfo, siteUrl }) {
  return (
    <form className="form-stack" onSubmit={handleSubmit}>
      <div className="form-grid">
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
      </div>

      <AiScriptGenerator
        url={siteUrl}
        onGenerated={({ documentExtractor, pageResolver }) =>
          setSiteUpdateInfo((prev) => ({
            ...prev,
            ...(documentExtractor ? { docextr: documentExtractor } : {}),
            ...(pageResolver ? { pageres: pageResolver } : {}),
          }))
        }
      />

      <div className="form-group">
        <label>
          Document extractor (Script JS){' '}
          <span style={{ color: 'var(--text-muted)', fontWeight: 400, fontSize: '0.9em' }}>
            (Ver{' '}
            <a
              href="https://cheerio.js.org/docs/basics/selecting/"
              target="_blank"
              rel="noopener noreferrer"
              className="label-link"
            >
              documentación de Cheerio
            </a>
            )
          </span>
          :
        </label>
        <CodeEditor
          value={siteUpdateInfo.docextr}
          height="135px"
          onChange={(val) =>
            setSiteUpdateInfo({ ...siteUpdateInfo, docextr: val })
          }
        />
      </div>

      <div className="form-group">
        <label>Page resolver (Script JS — Opcional):</label>
        <CodeEditor
          value={siteUpdateInfo.pageres}
          height="135px"
          onChange={(val) =>
            setSiteUpdateInfo({ ...siteUpdateInfo, pageres: val })
          }
        />
      </div>

      <ExtractorTester url={siteUrl} documentExtractor={siteUpdateInfo.docextr} pageResolver={siteUpdateInfo.pageres} />

      <div>
        <button type="submit" className="btn-primary">
          <Save size={16} />
          Guardar cambios
        </button>
      </div>
    </form>
  );
}

export default ModificarSitioForm;
