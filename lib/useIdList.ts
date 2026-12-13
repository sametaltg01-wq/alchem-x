"use client";

import { useCallback, useEffect, useMemo, useState, useSyncExternalStore } from "react";

/** localStorage'da tutulan kimlik listeleri (favoriler, karşılaştırma). Sekmeler arası senkron. */
export const FAVORITES_KEY = "alchemix:favorites";
export const COMPARE_KEY = "alchemix:compare";
export const COMPARE_MAX = 3;

const listeners = new Set<() => void>();
const notify = () => listeners.forEach((l) => l());

function subscribe(cb: () => void) {
  listeners.add(cb);
  window.addEventListener("storage", cb);
  return () => {
    listeners.delete(cb);
    window.removeEventListener("storage", cb);
  };
}

function readRaw(key: string): string {
  try {
    return window.localStorage.getItem(key) ?? "";
  } catch {
    return "";
  }
}

function parse(raw: string): string[] {
  if (!raw) return [];
  try {
    const v = JSON.parse(raw);
    return Array.isArray(v) ? v.filter((x): x is string => typeof x === "string") : [];
  } catch {
    return [];
  }
}

function write(key: string, ids: string[]) {
  try {
    window.localStorage.setItem(key, JSON.stringify(ids));
  } catch {
    /* depolama kapalıysa (gizli mod vb.) sessizce geç */
  }
  notify();
}

export function useIdList(key: string, max?: number) {
  const raw = useSyncExternalStore(subscribe, () => readRaw(key), () => "");
  const ids = useMemo(() => parse(raw), [raw]);
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const has = useCallback((id: string) => ids.includes(id), [ids]);
  const isFull = max !== undefined && ids.length >= max;

  const add = useCallback(
    (id: string) => {
      const cur = parse(readRaw(key));
      if (cur.includes(id)) return true;
      if (max !== undefined && cur.length >= max) return false;
      write(key, [...cur, id]);
      return true;
    },
    [key, max]
  );
  const remove = useCallback(
    (id: string) => write(key, parse(readRaw(key)).filter((x) => x !== id)),
    [key]
  );
  const toggle = useCallback(
    (id: string) => (parse(readRaw(key)).includes(id) ? (remove(id), true) : add(id)),
    [key, add, remove]
  );
  const clear = useCallback(() => write(key, []), [key]);

  return { ids, has, add, remove, toggle, clear, isFull, mounted };
}

export const useFavorites = () => useIdList(FAVORITES_KEY);
export const useCompare = () => useIdList(COMPARE_KEY, COMPARE_MAX);
