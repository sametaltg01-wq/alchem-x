"use client";

import Image from "next/image";
import { useState } from "react";

export function ImageGallery({ name, images }: { name: string; images: string[] }) {
  const [active, setActive] = useState(0);

  if (images.length === 0) {
    return (
      <div className="flex aspect-[4/5] w-full flex-col items-center justify-center border border-gold/40 bg-night text-ivory">
        <span className="display text-4xl">{name}</span>
        <span className="mt-2 text-sm font-light text-stone">Fotoğraf yakında</span>
      </div>
    );
  }

  return (
    <div>
      <div className="relative aspect-[4/5] w-full overflow-hidden bg-night">
        <Image
          key={images[active]}
          src={images[active]}
          alt={`${name}, fotoğraf ${active + 1}`}
          fill
          priority={active === 0}
          sizes="(min-width:768px) 48vw, 100vw"
          className="object-cover"
        />
      </div>
      {images.length > 1 && (
        <ul className="mt-3 grid grid-cols-5 gap-3">
          {images.map((src, i) => (
            <li key={src}>
              <button
                type="button"
                onClick={() => setActive(i)}
                aria-label={`Fotoğraf ${i + 1}`}
                aria-current={i === active}
                className={`relative block aspect-square w-full overflow-hidden border ${i === active ? "border-gold" : "border-transparent"}`}
              >
                <Image src={src} alt="" fill sizes="10vw" className="object-cover" loading="lazy" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
