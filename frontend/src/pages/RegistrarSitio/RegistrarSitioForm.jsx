import { Save } from 'lucide-react';
import AiScriptGenerator from '../../components/AiScriptGenerator.jsx';
import CodeEditor from '../../components/CodeEditor.jsx';
import ExtractorTester from '../../components/ExtractorTester.jsx';

const DOC_EXTRACTOR_PLACEHOLDER = `function (request, response) {
  const $ = cheerio.load(response.body);
  return [{
    name: $('title').text().trim(),
    url: request.url,
    description: $('meta[name="description"]').attr('content') || ''
  }];
}`;

const PAGE_RESOLVER_PLACEHOLDER = `function (request, response) {
  const $ = cheerio.load(response.body);
  return $('a').map((_, el) => $(el).attr('href')).get();
}`;

function RegistrarSitioForm({ handleSubmit, siteCreateInfo, setSiteCreateInfo }) {
  return (
    <form className="card form-stack" onSubmit={handleSubmit}>
      <div className="form-grid">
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
            placeholder="Mi sitio"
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
      </div>

      <AiScriptGenerator
        url={siteCreateInfo.url}
        onGenerated={({ documentExtractor, pageResolver }) =>
          setSiteCreateInfo((prev) => ({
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
          value={siteCreateInfo.docextr}
          placeholder={DOC_EXTRACTOR_PLACEHOLDER}
          height="190px"
          onChange={(val) =>
            setSiteCreateInfo({ ...siteCreateInfo, docextr: val })
          }
        />
      </div>

      <div className="form-group">
        <label>Page resolver (Script JS — Opcional):</label>
        <CodeEditor
          value={siteCreateInfo.pageres}
          placeholder={PAGE_RESOLVER_PLACEHOLDER}
          height="140px"
          onChange={(val) =>
            setSiteCreateInfo({ ...siteCreateInfo, pageres: val })
          }
        />
      </div>

      <ExtractorTester
        url={siteCreateInfo.url}
        documentExtractor={siteCreateInfo.docextr}
        pageResolver={siteCreateInfo.pageres}
      />

      <div>
        <button type="submit" className="btn-primary">
          <Save size={16} />
          Crear sitio
        </button>
      </div>
    </form>
  );
}

export default RegistrarSitioForm;
