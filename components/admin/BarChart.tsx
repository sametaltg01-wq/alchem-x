export interface Point { label: string; value: number }

/** Sunucuda çizilen sade SVG sütun grafiği (kütüphanesiz). */
export function BarChart({ title, data, height = 160 }: { title: string; data: Point[]; height?: number }) {
  const W = 640, padL = 34, padB = 22, padT = 8;
  const max = Math.max(1, ...data.map((d) => d.value));
  const niceMax = max <= 4 ? max : Math.ceil(max / 4) * 4;
  const innerW = W - padL, innerH = height - padB - padT;
  const bw = innerW / Math.max(1, data.length);
  const every = Math.ceil(data.length / 8);
  const total = data.reduce((a, d) => a + d.value, 0);
  return (
    <figure>
      <svg viewBox={`0 0 ${W} ${height}`} role="img" aria-label={`${title}: toplam ${total}`} className="w-full">
        {[0, 0.5, 1].map((t) => {
          const y = padT + innerH * (1 - t);
          return (
            <g key={t}>
              <line x1={padL} x2={W} y1={y} y2={y} stroke="#111" strokeOpacity="0.12" />
              <text x={padL - 6} y={y + 4} textAnchor="end" fontSize="10" fill="#858078">{Math.round(niceMax * t)}</text>
            </g>
          );
        })}
        {data.map((d, i) => {
          const h = (d.value / niceMax) * innerH;
          const x = padL + i * bw;
          return (
            <g key={i}>
              <rect x={x + bw * 0.15} y={padT + innerH - h} width={bw * 0.7} height={Math.max(h, d.value > 0 ? 1.5 : 0)} fill="#B69A65">
                <title>{`${d.label}: ${d.value}`}</title>
              </rect>
              {i % every === 0 && <text x={x + bw / 2} y={height - 6} textAnchor="middle" fontSize="10" fill="#858078">{d.label}</text>}
            </g>
          );
        })}
      </svg>
      <table className="sr-only">
        <caption>{title}</caption>
        <tbody>{data.map((d, i) => <tr key={i}><th scope="row">{d.label}</th><td>{d.value}</td></tr>)}</tbody>
      </table>
    </figure>
  );
}

export function RankList({ title, rows, empty }: { title: string; rows: { label: string; n: number }[]; empty: string }) {
  const max = Math.max(1, ...rows.map((r) => r.n));
  return (
    <section className="a-card">
      <h2 className="display text-2xl">{title}</h2>
      {rows.length === 0 ? <p className="mt-3 text-[0.9rem] font-light text-stone">{empty}</p> : (
        <ol className="mt-4 grid gap-3">
          {rows.map((r, i) => (
            <li key={`${r.label}-${i}`}>
              <div className="flex justify-between gap-4 text-[0.9rem]"><span className="truncate">{r.label}</span><span className="text-stone">{r.n}</span></div>
              <div className="mt-1 h-1 bg-ink/10"><div className="h-1 bg-gold" style={{ width: `${(r.n / max) * 100}%` }} /></div>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}
