import { useState } from 'react';
import { Sparkles, AlertCircle, Wand2 } from 'lucide-react';
import { generateScripts } from '../services/SitesService.js';

function AiScriptGenerator({ url, onGenerated }) {
  const [prompt, setPrompt] = useState('');
  const [target, setTarget] = useState('both');
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState('');
  const [infoMsg, setInfoMsg] = useState('');

  const handleGenerate = async () => {
    setError('');
    setInfoMsg('');

    if (!url || !url.trim()) {
      setError('Ingresá primero la URL del sitio para que la IA pueda analizar su HTML.');
      return;
    }

    if (!prompt.trim()) {
      setError('Describí qué datos querés extraer o qué enlaces seguir.');
      return;
    }

    setIsGenerating(true);
    try {
      const data = await generateScripts({ url: url.trim(), prompt: prompt.trim(), target });
      onGenerated({
        documentExtractor: data.documentExtractor,
        pageResolver: data.pageResolver,
      });
      setInfoMsg(
        data.note ||
          'Scripts generados en los editores. Probá el resultado con "Probar extractor ahora".',
      );
    } catch (err) {
      const msg = err.response?.data?.message || err.message || 'Error al generar los scripts.';
      setError(Array.isArray(msg) ? msg.join(' ') : msg);
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="ai-box">
      <div className="ai-box-header">
        <span className="ai-title">
          <Sparkles size={16} color="#a78bfa" />
          Asistente IA para Generar Extractores
        </span>
        <select
          value={target}
          onChange={(e) => setTarget(e.target.value)}
          className="ai-select"
          aria-label="Qué scripts generar"
        >
          <option value="both">Generar ambos scripts</option>
          <option value="documentExtractor">Solo Document Extractor</option>
          <option value="pageResolver">Solo Page Resolver</option>
        </select>
      </div>

      <div className="ai-input-row">
        <input
          type="text"
          placeholder='Ej: "Extraé el título, precio y enlace de cada libro, y seguí los links de paginación"'
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
        />
        <button
          type="button"
          className="btn-ai"
          onClick={handleGenerate}
          disabled={isGenerating}
        >
          <Wand2 size={15} />
          {isGenerating ? 'Analizando HTML...' : 'Generar con IA'}
        </button>
      </div>

      {error && (
        <div className="tester-alert tester-alert-error">
          <AlertCircle size={16} />
          <span>{error}</span>
        </div>
      )}

      {infoMsg && <p className="ai-info">{infoMsg}</p>}
    </div>
  );
}

export default AiScriptGenerator;
