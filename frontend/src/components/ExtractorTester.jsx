import { useState } from 'react';
import { Play, AlertCircle, CheckCircle2, Link2 } from 'lucide-react';
import { testExtractor } from '../services/SitesService.js';
import { validateJsFunction } from '../utils/validators.js';

function ExtractorTester({ url, documentExtractor, pageResolver }) {
  const [isTesting, setIsTesting] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

  const handleTest = async () => {
    setError('');
    setResult(null);

    if (!url || !url.trim()) {
      setError('Ingresá primero una URL válida para probar el extractor.');
      return;
    }

    try {
      validateJsFunction(documentExtractor, 'documentExtractor');
      if (pageResolver && pageResolver.trim() !== '') {
        validateJsFunction(pageResolver, 'pageResolver');
      }
    } catch (validationError) {
      setError(validationError.message);
      return;
    }

    setIsTesting(true);
    try {
      const data = await testExtractor({ url, documentExtractor, pageResolver });
      setResult(data);
    } catch (err) {
      const msg = err.response?.data?.message || err.message || 'No se pudo probar el extractor.';
      setError(Array.isArray(msg) ? msg.join(' ') : msg);
    } finally {
      setIsTesting(false);
    }
  };

  return (
    <div className="tester-box">
      <div className="tester-actions">
        <button type="button" onClick={handleTest} disabled={isTesting}>
          <Play size={15} />
          {isTesting ? 'Probando extractor...' : 'Probar extractor ahora'}
        </button>
        <span className="tester-hint">
          Descargá la URL principal y ejecutá tus scripts sin crear el sitio todavía.
        </span>
      </div>

      {error && (
        <div className="tester-alert tester-alert-error">
          <AlertCircle size={16} />
          <span>{error}</span>
        </div>
      )}

      {result && (
        <div className="tester-result">
          <div className="tester-result-header">
            <span className="badge badge-completed">
              <CheckCircle2 size={13} />
              {result.documentsCount} docs extraídos ({result.elapsedMs} ms)
            </span>
            <span className="badge badge-idle">
              <Link2 size={13} />
              {result.linksCount} enlaces detectados
            </span>
          </div>

          <pre className="code-viewer" style={{ maxHeight: '260px' }}>
            {result.documentsCount > 0
              ? JSON.stringify(result.documents, null, 2)
              : 'El script corrió sin errores, pero devolvió 0 documentos ([]). Revisá tus selectores CSS.'}
          </pre>
        </div>
      )}
    </div>
  );
}

export default ExtractorTester;
