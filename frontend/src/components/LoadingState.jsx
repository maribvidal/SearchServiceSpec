import { Loader2 } from 'lucide-react';

function LoadingState({
  title = 'Cargando...',
  subtitle = 'Obteniendo la información, aguardá un momento.',
  fullScreen = false,
}) {
  return (
    <div className={`loading-state ${fullScreen ? 'loading-fullscreen' : 'card'}`}>
      <Loader2 size={28} className="loading-spinner" />
      <div className="loading-text">
        <strong>{title}</strong>
        {subtitle && <span>{subtitle}</span>}
      </div>
    </div>
  );
}

export default LoadingState;