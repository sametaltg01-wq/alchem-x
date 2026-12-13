"use client";

import { useState } from "react";
import { X } from "lucide-react";

export function TagInput({
  value, onChange, placeholder, id,
}: { value: string[]; onChange: (v: string[]) => void; placeholder?: string; id?: string }) {
  const [draft, setDraft] = useState("");
  const add = (raw: string) => {
    const parts = raw.split(",").map((s) => s.trim()).filter(Boolean);
    if (!parts.length) return;
    const next = [...value];
    for (const p of parts) if (!next.some((x) => x.toLocaleLowerCase("tr") === p.toLocaleLowerCase("tr"))) next.push(p);
    onChange(next);
    setDraft("");
  };
  return (
    <div className="border border-ink/25 bg-white/70 p-2 focus-within:border-gold">
      <ul className="flex flex-wrap gap-2">
        {value.map((t) => (
          <li key={t} className="flex items-center gap-1 border border-ink/20 bg-ivory px-2 py-1 text-[0.85rem]">
            {t}
            <button type="button" aria-label={`${t} notasını kaldır`} onClick={() => onChange(value.filter((x) => x !== t))} className="text-stone hover:text-ink">
              <X size={14} aria-hidden />
            </button>
          </li>
        ))}
      </ul>
      <input
        id={id} value={draft} placeholder={placeholder ?? "Yazıp Enter'a basın"}
        onChange={(e) => (e.target.value.includes(",") ? add(e.target.value) : setDraft(e.target.value))}
        onKeyDown={(e) => {
          if (e.key === "Enter") { e.preventDefault(); add(draft); }
          if (e.key === "Backspace" && !draft && value.length) onChange(value.slice(0, -1));
        }}
        onBlur={() => add(draft)}
        className="mt-1 w-full bg-transparent px-1 py-1.5 text-[0.95rem] font-light focus:outline-none"
      />
    </div>
  );
}
