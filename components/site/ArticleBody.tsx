export function ArticleBody({ content }: { content: string }) {
  const blocks = content.split(/\n{2,}/).map((b) => b.trim()).filter(Boolean);
  return (
    <div>
      {blocks.map((b, i) =>
        b.startsWith("## ") ? (
          <h2 key={i} className="display mb-2 mt-14 text-4xl">{b.slice(3)}</h2>
        ) : (
          <p key={i} className="serif-body mt-5 whitespace-pre-line text-[1.3rem] text-ink/90">{b}</p>
        )
      )}
    </div>
  );
}
