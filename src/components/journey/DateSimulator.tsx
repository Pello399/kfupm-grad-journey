"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { CalendarClock, RotateCcw, X } from "lucide-react";
import {
  computeJourneyState,
  epochToZonedInput,
  formatDateTime,
  getMeta,
  getStationById,
  zonedToEpoch,
} from "@/lib/data";
import { clearSimulatedTime, setSimulatedTime, shiftTime } from "@/lib/clock";

interface Preset {
  label: string;
  /** Month-day and time; the year comes from meta.ceremony.date. */
  at: string;
}

/** The judge presets. Hints are read live from whichever station is active then. */
const PRESETS: Preset[] = [
  { label: "21 مارس", at: "03-21T09:00" },
  { label: "4 أبريل", at: "04-04T09:00" },
  { label: "14 أبريل", at: "04-14T18:00" },
  { label: "15 أبريل · 4:00 م", at: "04-15T16:00" },
  { label: "15 أبريل · 8:30 م", at: "04-15T20:30" },
  { label: "15 أبريل · 10:30 م", at: "04-15T22:30" },
];

const HOUR = 3_600_000;
const DAY = 24 * HOUR;

interface DateSimulatorProps {
  now: number;
  isSimulated: boolean;
  activeTitle: string;
  /** Called after a jump so the journey refocuses on the active station. */
  onJump: () => void;
}

/** Floating "أداة محاكاة التاريخ" for judges. */
export function DateSimulator({ now, isSimulated, activeTitle, onJump }: DateSimulatorProps) {
  const [open, setOpen] = useState(false);
  const year = getMeta().ceremony.date.slice(0, 4);

  const jump = (epoch: number) => {
    setSimulatedTime(epoch);
    onJump();
  };

  return (
    <div className="fixed bottom-4 start-4 z-40 flex flex-col items-start gap-3">
      <AnimatePresence>
        {open && (
          <motion.section
            role="dialog"
            aria-label="أداة محاكاة التاريخ"
            initial={{ opacity: 0, y: 12, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.97 }}
            transition={{ duration: 0.16 }}
            className="w-[min(92vw,22rem)] rounded-3xl border border-white/10 bg-night/95 p-4 text-white shadow-2xl shadow-black/40 backdrop-blur"
          >
            <div className="mb-3 flex items-center justify-between">
              <h2 className="flex items-center gap-2 text-sm font-bold">
                <CalendarClock className="size-4 text-gold" aria-hidden />
                أداة محاكاة التاريخ
              </h2>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="grid size-8 place-items-center rounded-full bg-white/10 hover:bg-white/20"
                aria-label="إغلاق"
              >
                <X className="size-4" aria-hidden />
              </button>
            </div>

            <div className="mb-3 rounded-2xl bg-white/5 p-3 text-xs">
              <p className="text-white/60">{isSimulated ? "الوقت المحاكى" : "الوقت الحقيقي"} ({getMeta().timezone})</p>
              <p className="mt-0.5 text-sm font-semibold">{formatDateTime(now)}</p>
              <p className="mt-1 text-white/60">
                المحطة النشطة: <span className="font-semibold text-gold">{activeTitle}</span>
              </p>
            </div>

            <div className="grid grid-cols-2 gap-2">
              {PRESETS.map((p) => {
                const epoch = zonedToEpoch(`${year}-${p.at}`);
                const hint = hintFor(epoch);
                const selected = isSimulated && Math.abs(now - epoch) < 60_000 * 5;
                return (
                  <button
                    key={p.at}
                    type="button"
                    onClick={() => jump(epoch)}
                    className={`rounded-xl px-3 py-2 text-start transition focus:outline-none focus:ring-2 focus:ring-gold ${
                      selected ? "bg-gold text-plum" : "bg-white/10 hover:bg-white/20"
                    }`}
                  >
                    <span className="block text-xs font-bold">{p.label}</span>
                    {hint && <span className={`block truncate text-[10px] ${selected ? "text-plum/70" : "text-white/55"}`}>{hint}</span>}
                  </button>
                );
              })}
            </div>

            <div className="mt-3 grid grid-cols-4 gap-1.5 text-xs" dir="ltr">
              {[
                { label: "−1 يوم", d: -DAY },
                { label: "−1 س", d: -HOUR },
                { label: "+1 س", d: HOUR },
                { label: "+1 يوم", d: DAY },
              ].map((b) => (
                <button
                  key={b.label}
                  type="button"
                  onClick={() => {
                    shiftTime(b.d);
                    onJump();
                  }}
                  className="rounded-lg bg-white/10 py-1.5 hover:bg-white/20"
                >
                  {b.label}
                </button>
              ))}
            </div>

            <label className="mt-3 block text-xs text-white/60">
              تاريخ ووقت مخصص
              <input
                type="datetime-local"
                dir="ltr"
                value={epochToZonedInput(now)}
                onChange={(e) => {
                  if (e.target.value) jump(zonedToEpoch(e.target.value));
                }}
                className="mt-1 w-full rounded-xl bg-white/10 px-3 py-2 text-sm text-white [color-scheme:dark] focus:outline-none focus:ring-2 focus:ring-gold"
              />
            </label>

            <button
              type="button"
              onClick={() => {
                clearSimulatedTime();
                onJump();
              }}
              disabled={!isSimulated}
              className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-white/10 py-2 text-xs font-medium hover:bg-white/20 disabled:opacity-40"
            >
              <RotateCcw className="size-3.5" aria-hidden />
              العودة إلى الوقت الحقيقي
            </button>
          </motion.section>
        )}
      </AnimatePresence>

      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className={`inline-flex items-center gap-2 rounded-full px-4 py-3 text-sm font-bold shadow-xl shadow-black/25 transition focus:outline-none focus:ring-2 focus:ring-gold focus:ring-offset-2 ${
          isSimulated ? "bg-gold text-plum" : "bg-plum text-white"
        }`}
      >
        <CalendarClock className="size-5" aria-hidden />
        أداة محاكاة التاريخ
      </button>
    </div>
  );
}

/** Title of the station the date engine would focus on at `epoch`. */
function hintFor(epoch: number): string | null {
  return getStationById(computeJourneyState(epoch).activeId)?.title ?? null;
}
