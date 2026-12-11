import { useEffect } from 'react';

const DISPLAY_TIME_MS = 3000;

function Popup({ message, isVisible, onClose, type = 'error' }) {
  useEffect(() => {
    if (isVisible) {
      const timer = setTimeout(() => {
        onClose();
      }, DISPLAY_TIME_MS);
      return () => clearTimeout(timer);
    }
  }, [isVisible, onClose]);

  if (!isVisible) return null;

  const variantClass = type === 'success' ? 'popup-success' : 'popup-error';

  return (
    <div className={`popup-toast ${variantClass}`}>
      <span>{message}</span>
      <button
        type="button"
        className="popup-close"
        onClick={onClose}
        aria-label="Cerrar notificación"
      >
        ✕
      </button>
    </div>
  );
}

export default Popup;