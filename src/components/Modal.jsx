import { useEffect, useRef } from 'react';
import { X } from 'lucide-react';

/**
 * Accessible modal using the native HTML <dialog> element.
 */
export default function Modal({ isOpen, onClose, title, children, footer }) {
  const dialogRef = useRef(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (isOpen && !dialog.open) {
      dialog.showModal();
    } else if (!isOpen && dialog.open) {
      dialog.close();
    }
  }, [isOpen]);

  const handleBackdropClick = (event) => {
    if (event.target === dialogRef.current) {
      onClose();
    }
  };

  return (
    <dialog
      ref={dialogRef}
      className="modal-dialog"
      onCancel={onClose}
      onClick={handleBackdropClick}
      aria-labelledby="modal-title"
    >
      <div className="modal-dialog__header">
        <h2 id="modal-title" className="modal-dialog__title">
          {title}
        </h2>
        <button
          type="button"
          className="modal-dialog__close"
          onClick={onClose}
          aria-label="Close modal"
        >
          <X size={20} />
        </button>
      </div>
      <div className="modal-dialog__body">{children}</div>
      {footer && <div className="modal-dialog__footer">{footer}</div>}
    </dialog>
  );
}
