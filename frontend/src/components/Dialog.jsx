import { useEffect, useRef } from 'react';
import { X } from 'lucide-react';

/**
 * Accessible native <dialog> wrapper.
 * - Uses showModal() for top-layer promotion, focus trapping, and Esc key.
 * - Implements closedby="any" for light-dismiss when supported.
 * - Falls back to manual backdrop-click detection for Safari.
 */
export default function Dialog({ open, onClose, title, children, footer, accent = 'pets' }) {
  const ref = useRef(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;

    if (open) {
      if (!dialog.open) dialog.showModal();
    } else {
      if (dialog.open) dialog.close();
    }
  }, [open]);

  // Sync close events from Esc key or native close
  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    const handleClose = () => onClose?.();
    dialog.addEventListener('close', handleClose);
    return () => dialog.removeEventListener('close', handleClose);
  }, [onClose]);

  // Fallback light-dismiss for Safari (closedby not supported)
  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if ('closedBy' in HTMLDialogElement.prototype) return; // native handles it

    const handleClick = (e) => {
      if (e.target !== dialog) return;
      const rect = dialog.getBoundingClientRect();
      const isContent =
        rect.top <= e.clientY && e.clientY <= rect.top + rect.height &&
        rect.left <= e.clientX && e.clientX <= rect.left + rect.width;
      if (!isContent) dialog.close();
    };

    dialog.addEventListener('click', handleClick);
    return () => dialog.removeEventListener('click', handleClick);
  }, []);

  const accentColor = accent === 'cars' ? 'var(--cars-500)' : 'var(--pets-500)';

  return (
    // closedby="any" enables declarative light-dismiss in Chrome/Edge/Firefox
    <dialog ref={ref} closedby="any" aria-labelledby="dialog-title-id">
      <div className="dialog-header">
        <h2
          id="dialog-title-id"
          className="dialog-title"
          style={{ color: accentColor }}
        >
          {title}
        </h2>
        <button
          className="btn-icon"
          onClick={() => ref.current?.close()}
          aria-label="Cerrar"
        >
          <X size={16} />
        </button>
      </div>
      <div className="dialog-body">{children}</div>
      {footer && <div className="dialog-footer">{footer}</div>}
    </dialog>
  );
}
