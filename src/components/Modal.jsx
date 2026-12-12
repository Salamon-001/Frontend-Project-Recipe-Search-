import { createContext, useContext, useEffect, useId, useRef } from 'react';
import { createPortal } from 'react-dom';

const ModalContext = createContext(null);
const FOCUSABLE_SELECTOR = [
  'a[href]',
  'area[href]',
  'button:not([disabled])',
  'input:not([disabled]):not([type="hidden"])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  '[contenteditable="true"]',
  '[tabindex]:not([tabindex="-1"])',
].join(',');

function getFocusableElements(dialog) {
  if (!dialog) return [];
  return Array.from(dialog.querySelectorAll(FOCUSABLE_SELECTOR))
    .filter((element) => !element.hasAttribute('hidden') && element.getAttribute('aria-hidden') !== 'true');
}

function useModalIds() {
  const context = useContext(ModalContext);
  if (!context) throw new Error('Modal parts must be used inside a Modal.');
  return context;
}

function ModalTitle({ children, className = '', ...props }) {
  const { titleId } = useModalIds();
  return <h2 {...props} id={titleId} className={`modal-title ${className}`.trim()}>{children}</h2>;
}

function ModalDescription({ children, className = '', ...props }) {
  const { descriptionId } = useModalIds();
  return <p {...props} id={descriptionId} className={`modal-description ${className}`.trim()}>{children}</p>;
}

function ModalActions({ children, className = '', ...props }) {
  useModalIds();
  return <div {...props} className={`modal-actions ${className}`.trim()}>{children}</div>;
}

function ModalRoot({ isOpen, onClose, children }) {
  const titleId = useId();
  const descriptionId = useId();
  const dialogRef = useRef(null);
  const onCloseRef = useRef(onClose);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    if (!isOpen) return undefined;

    const previouslyFocused = document.activeElement;
    const previousBodyOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const dialog = dialogRef.current;
    const focusableElements = getFocusableElements(dialog);
    (focusableElements[0] ?? dialog)?.focus();

    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        event.preventDefault();
        onCloseRef.current();
        return;
      }

      if (event.key !== 'Tab') return;

      const elements = getFocusableElements(dialogRef.current);
      if (elements.length === 0) {
        event.preventDefault();
        dialogRef.current?.focus();
        return;
      }

      const first = elements[0];
      const last = elements[elements.length - 1];
      const focusIsOutsideDialog = !dialogRef.current?.contains(document.activeElement);

      if (event.shiftKey && (document.activeElement === first || focusIsOutsideDialog)) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && (document.activeElement === last || focusIsOutsideDialog)) {
        event.preventDefault();
        first.focus();
      }
    }

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = previousBodyOverflow;
      if (previouslyFocused instanceof HTMLElement && previouslyFocused.isConnected) {
        previouslyFocused.focus();
      }
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const contextValue = { titleId, descriptionId };
  return createPortal(
    <ModalContext.Provider value={contextValue}>
      <div
        className="modal-backdrop"
        role="presentation"
        onClick={(event) => {
          if (event.target === event.currentTarget) onClose();
        }}
      >
        <div
          ref={dialogRef}
          className="modal-dialog"
          role="dialog"
          aria-modal="true"
          aria-labelledby={titleId}
          aria-describedby={descriptionId}
          tabIndex={-1}
        >
          {children}
        </div>
      </div>
    </ModalContext.Provider>,
    document.body,
  );
}

ModalRoot.Title = ModalTitle;
ModalRoot.Description = ModalDescription;
ModalRoot.Actions = ModalActions;

export default ModalRoot;
