import { useEffect, useId, useRef } from 'react';
import { X } from 'lucide-react';

export default function Modal({ title, description, pending = false, onDismiss, children }) {
  const ref = useRef(null);
  const titleId = useId();
  const descriptionId = useId();

  useEffect(() => {
    const dialog = ref.current;
    const previousFocus = document.activeElement;
    dialog.showModal();
    dialog.querySelector('[data-dialog-focus]')?.focus();
    return () => {
      dialog.close();
      if (previousFocus?.isConnected) previousFocus.focus();
    };
  }, []);

  return (
    <dialog ref={ref} aria-labelledby={titleId} aria-describedby={description ? descriptionId : undefined}
      onCancel={(event) => { event.preventDefault(); if (!pending) onDismiss(); }}
      className="m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-xl overflow-y-auto rounded-2xl border border-line bg-surface text-ink shadow-2xl backdrop:bg-slate-950/45">
      <div className="flex items-start justify-between gap-4 border-b border-line px-5 py-4 sm:px-6">
        <div>
          <h2 id={titleId} className="text-xl font-semibold">{title}</h2>
          {description && <p id={descriptionId} className="mt-1 text-sm leading-6 text-muted">{description}</p>}
        </div>
        <button type="button" onClick={onDismiss} disabled={pending} aria-label="Pencereyi kapat"
          className="grid size-11 shrink-0 place-items-center rounded-lg text-muted hover:bg-slate-100 disabled:opacity-50">
          <X size={20} aria-hidden="true" />
        </button>
      </div>
      <div className="p-5 sm:p-6">{children}</div>
    </dialog>
  );
}
