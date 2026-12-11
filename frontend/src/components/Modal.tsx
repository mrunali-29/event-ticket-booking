import { X } from 'lucide-react';
import { ReactNode, useEffect, useId, useRef } from 'react';
import { createPortal } from 'react-dom';

const VARIANTS = {
  center: {
    overlay: 'items-end justify-center sm:items-center sm:p-4',
    panel: 'max-h-[90vh] max-w-lg animate-rise rounded-t-3xl sm:rounded-3xl',
  },
  /** A full-height panel from the right edge, for longer forms. */
  side: { overlay: 'justify-end', panel: 'h-full max-w-md animate-slide-in sm:rounded-l-3xl' },
};

interface Props {
  title: string;
  onClose: () => void;
  children: ReactNode;
  variant?: keyof typeof VARIANTS;
}

/** A dialog over the page; closes on Escape or a click outside. A bottom sheet on phones. */
export function Modal({ title, onClose, children, variant = 'center' }: Props) {
  const titleId = useId();
  const panel = useRef<HTMLDivElement>(null);
  const close = useRef(onClose);
  close.current = onClose;

  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null;
    panel.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && close.current();
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      opener?.focus();
    };
  }, []);

  return createPortal(
    <div
      className={`fixed inset-0 z-20 flex animate-fade-in bg-slate-950/60 backdrop-blur-sm ${VARIANTS[variant].overlay}`}
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <div
        ref={panel}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        data-variant={variant}
        className={`w-full overflow-y-auto bg-surface p-6 text-left text-ink shadow-2xl outline-none ${VARIANTS[variant].panel}`}
      >
        <div className="mb-4 flex items-start justify-between gap-4">
          <h2 id={titleId} className="text-lg font-bold break-words">
            {title}
          </h2>
          <button type="button" aria-label="Close" className="cursor-pointer rounded-full p-1 text-muted hover:bg-subtle hover:text-ink" onClick={onClose}>
            <X className="size-5" aria-hidden="true" />
          </button>
        </div>
        {children}
      </div>
    </div>,
    document.body,
  );
}
