"use client";

import confetti from "canvas-confetti";

const COLORS = ["#E5B82E", "#2E1A47", "#F8F7FC", "#F3D77A"];

/** A short, subtle confetti burst from the given element (or screen centre). */
export function celebrate(origin?: HTMLElement | null) {
  if (typeof window === "undefined") return;
  let x = 0.5;
  let y = 0.6;
  if (origin) {
    const r = origin.getBoundingClientRect();
    x = (r.left + r.width / 2) / window.innerWidth;
    y = (r.top + r.height / 2) / window.innerHeight;
  }
  void confetti({
    particleCount: 60,
    spread: 70,
    startVelocity: 28,
    gravity: 0.9,
    ticks: 140,
    scalar: 0.8,
    origin: { x, y },
    colors: COLORS,
    disableForReducedMotion: true,
  });
}
