"use client";

/**
 * Tiny localStorage-backed stores built on useSyncExternalStore.
 * Values are `null` on the server, so nothing user-specific is prerendered.
 */
import { useCallback, useSyncExternalStore } from "react";

const PREFIX = "kfupm57.";
const listeners = new Map<string, Set<() => void>>();
const cache = new Map<string, { raw: string | null; value: unknown }>();

function fullKey(key: string) {
  return PREFIX + key;
}

function notify(key: string) {
  listeners.get(key)?.forEach((l) => l());
}

if (typeof window !== "undefined") {
  window.addEventListener("storage", (e) => {
    if (!e.key?.startsWith(PREFIX)) return;
    const key = e.key.slice(PREFIX.length);
    cache.delete(key);
    notify(key);
  });
}

export function readStored<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  let raw: string | null = null;
  try {
    raw = window.localStorage.getItem(fullKey(key));
  } catch {
    raw = null;
  }
  const cached = cache.get(key);
  if (cached && cached.raw === raw) return cached.value as T;
  let value: T = fallback;
  if (raw !== null) {
    try {
      value = JSON.parse(raw) as T;
    } catch {
      value = fallback;
    }
  }
  cache.set(key, { raw, value });
  return value;
}

export function writeStored<T>(key: string, value: T | null) {
  try {
    if (value === null) window.localStorage.removeItem(fullKey(key));
    else window.localStorage.setItem(fullKey(key), JSON.stringify(value));
  } catch {
    /* storage unavailable */
  }
  cache.delete(key);
  notify(key);
}

/**
 * React state persisted in localStorage. Returns `[value, setValue, ready]`;
 * `ready` is false during server rendering and hydration.
 */
export function useStoredState<T>(
  key: string,
  fallback: T,
): [T, (next: T | null) => void, boolean] {
  const subscribe = useCallback(
    (listener: () => void) => {
      let set = listeners.get(key);
      if (!set) listeners.set(key, (set = new Set()));
      set.add(listener);
      return () => {
        set.delete(listener);
      };
    },
    [key],
  );
  const value = useSyncExternalStore(
    subscribe,
    () => readStored(key, fallback),
    () => fallback,
  );
  const ready = useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
  const setValue = useCallback((next: T | null) => writeStored(key, next), [key]);
  return [value, setValue, ready];
}
