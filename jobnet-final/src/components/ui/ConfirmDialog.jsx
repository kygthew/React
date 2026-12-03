import { useState } from "react";
import Modal from "./Modal";

function ConfirmDialog({ title, text, confirmLabel = "Delete", onConfirm, onClose }) {
  const [busy, setBusy] = useState(false);

  async function handleConfirm() {
    setBusy(true);
    try {
      await onConfirm();
      onClose();
    } catch {
      setBusy(false);
      return;
    } finally {
      setBusy(false);
    }
  }

  return (
    <Modal title={title} eyebrow="PLEASE CONFIRM" onClose={busy ? () => {} : onClose} size="sm">
      <p className="muted">{text}</p>
      <div className="modal-actions">
        <button type="button" className="button button-ghost" onClick={onClose} disabled={busy}>
          Cancel
        </button>
        <button type="button" className="button button-danger" onClick={handleConfirm} disabled={busy}>
          {busy ? "Working..." : confirmLabel}
        </button>
      </div>
    </Modal>
  );
}

export default ConfirmDialog;
