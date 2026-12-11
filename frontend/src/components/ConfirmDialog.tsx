import { Modal } from './Modal';

interface Props {
  title: string;
  message: string;
  confirmLabel: string;
  pending: boolean;
  onConfirm: () => void;
  onClose: () => void;
}

/** Asks before doing something that can't be undone. */
export function ConfirmDialog({ title, message, confirmLabel, pending, onConfirm, onClose }: Props) {
  return (
    <Modal title={title} onClose={onClose}>
      <p className="text-sm text-slate-600">{message}</p>
      <div className="mt-6 flex justify-end gap-2">
        <button type="button" className="btn-secondary" onClick={onClose}>
          Go back
        </button>
        <button type="button" className="btn bg-red-600 text-white enabled:hover:bg-red-700" disabled={pending} onClick={onConfirm}>
          {confirmLabel}
        </button>
      </div>
    </Modal>
  );
}
