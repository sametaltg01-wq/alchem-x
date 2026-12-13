"use client";

import { useEffect, useRef } from "react";

export function ConfirmDialog({
  open, title, text, confirmLabel = "Sil", onConfirm, onCancel, busy,
}: { open: boolean; title: string; text: string; confirmLabel?: string; onConfirm: () => void; onCancel: () => void; busy?: boolean }) {
  const cancelRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!open) return;
    cancelRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onCancel();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onCancel]);
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-ink/60 px-4" onClick={onCancel}>
      <div
        role="alertdialog" aria-modal="true" aria-labelledby="cd-title" aria-describedby="cd-text"
        className="w-full max-w-md border border-ink/20 bg-ivory p-7" onClick={(e) => e.stopPropagation()}
      >
        <h2 id="cd-title" className="display text-3xl">{title}</h2>
        <p id="cd-text" className="mt-3 font-light text-ink/80">{text}</p>
        <div className="mt-7 flex justify-end gap-3">
          <button ref={cancelRef} type="button" className="a-btn a-btn-ghost" onClick={onCancel}>Vazgeç</button>
          <button type="button" className="a-btn a-btn-danger" disabled={busy} onClick={onConfirm}>
            {busy ? "İşleniyor…" : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
