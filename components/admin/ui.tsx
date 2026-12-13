import type { ReactNode } from "react";

export function PageHeader({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b border-ink/15 pb-5">
      <h1 className="display text-4xl md:text-5xl">{title}</h1>
      <div className="flex flex-wrap gap-2">{children}</div>
    </div>
  );
}

export function Field({
  label, hint, error, htmlFor, children, required,
}: { label: string; hint?: string; error?: string; htmlFor?: string; children: ReactNode; required?: boolean }) {
  return (
    <div>
      <label htmlFor={htmlFor} className="a-label">
        {label}{required && <span className="text-gold"> *</span>}
      </label>
      {children}
      {hint && !error && <p className="a-hint">{hint}</p>}
      {error && <p role="alert" className="a-error">{error}</p>}
    </div>
  );
}

export function Flash({ ok, err }: { ok?: string; err?: string }) {
  if (!ok && !err) return null;
  return (
    <p
      role={err ? "alert" : "status"}
      className={`mb-6 border px-4 py-3 text-[0.9rem] ${err ? "border-[#9b2c2c] text-[#9b2c2c]" : "border-gold text-ink"}`}
    >
      {err || ok}
    </p>
  );
}

export function StatusBadge({ status }: { status: "draft" | "published" }) {
  return status === "published" ? (
    <span className="a-badge border-gold text-ink">Yayında</span>
  ) : (
    <span className="a-badge border-ink/30 text-stone">Taslak</span>
  );
}

export function EmptyState({ text }: { text: string }) {
  return <p className="border border-dashed border-ink/25 px-6 py-12 text-center font-light text-stone">{text}</p>;
}
