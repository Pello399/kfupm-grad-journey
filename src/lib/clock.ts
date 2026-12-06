"use client";

/**
 * Journey clock: real time by default, or a simulated instant that keeps
 * ticking forward (used by the judge date simulator).
 *
 * Time is only read in the browser. On the server the snapshot is `null`, so
 * prerendering never touches the current time (required by cacheComponents).
 */
import { useSyncExternalStore } from "react";

const STORAGE_KEY = "kfupm57.sim-clock";
const TICK_MS = 1000;

interface SimAnchor {
  /** Simulated epoch at the moment the simulation was set. */
  sim: number;
  /** Real epoch at that same moment. */
  real: number;
}

let anchor: SimAnchor | null = null;
let anchorLoaded = false;
let snapshot: number | null = null;
const listeners = new Set<() => void>();
let timer: ReturnType<typeof setInterval> | null = null;

function loadAnchor() {
  if (anchorLoaded || typeof window === "undefined") return;
  anchorLoaded = true;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as SimAnchor;
      if (typeof parsed.sim === "number" && typeof parsed.real === "number") anchor = parsed;
    }
  } catch {
    anchor = null;
  }
}

function computeNow(): number {
  loadAnchor();
  const real = Date.now();
  if (!anchor) return real;
  // Re-anchor after a reload so the simulated time keeps counting from where it was.
  return anchor.sim + (real - anchor.real);
}

function emit() {
  snapshot = computeNow();
  for (const l of listeners) l();
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  if (!timer) timer = setInterval(emit, TICK_MS);
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0 && timer) {
      clearInterval(timer);
      timer = null;
    }
  };
}

function getSnapshot(): number {
  if (snapshot === null) snapshot = computeNow();
  return snapshot;
}

function getServerSnapshot(): number | null {
  return null;
}

/** Current journey time in epoch ms, or `null` while server rendering. */
export function useJourneyNow(): number | null {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

function getSimSnapshot(): boolean {
  loadAnchor();
  return anchor !== null;
}

/** Whether the simulated clock is on. `false` on the server. */
export function useIsSimulated(): boolean {
  return useSyncExternalStore(subscribe, getSimSnapshot, () => false);
}

/** Jump the journey clock to `epoch` (it keeps ticking from there). */
export function setSimulatedTime(epoch: number) {
  anchor = { sim: epoch, real: Date.now() };
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(anchor));
  } catch {
    /* storage unavailable: keep in memory only */
  }
  emit();
}

/** Back to real time. */
export function clearSimulatedTime() {
  anchor = null;
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    /* ignore */
  }
  emit();
}

/** Shift the journey clock by `deltaMs` (simulated if needed). */
export function shiftTime(deltaMs: number) {
  setSimulatedTime(computeNow() + deltaMs);
}
