"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { assignPerfumeToCollection } from "@/lib/admin/actions/perfumes";

export function AddToCollection({ collectionId, options }: { collectionId: string; options: { id: string; name: string; from: string }[] }) {
  const router = useRouter();
  const [pick, setPick] = useState("");
  const [pending, start] = useTransition();
  const [err, setErr] = useState("");
  if (options.length === 0) return <p className="a-hint">Eklenebilecek başka parfüm yok.</p>;
  return (
    <div>
      <div className="flex flex-wrap gap-2">
        <select aria-label="Koleksiyona eklenecek parfüm" className="a-input max-w-xs" value={pick} onChange={(e) => setPick(e.target.value)}>
          <option value="">Parfüm seçin</option>
          {options.map((o) => <option key={o.id} value={o.id}>{o.name} ({o.from})</option>)}
        </select>
        <button type="button" className="a-btn a-btn-gold" disabled={!pick || pending}
          onClick={() => start(async () => {
            setErr("");
            const r = await assignPerfumeToCollection(pick, collectionId);
            if (r.ok) { setPick(""); router.refresh(); } else setErr(r.error);
          })}>
          {pending ? "Ekleniyor…" : "Koleksiyona ekle"}
        </button>
      </div>
      <p className="a-hint">Bir parfüm tek koleksiyonda bulunur; ekleyince önceki koleksiyonundan taşınır.</p>
      {err && <p role="alert" className="a-error">{err}</p>}
    </div>
  );
}
