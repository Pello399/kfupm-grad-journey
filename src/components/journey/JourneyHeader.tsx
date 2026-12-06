"use client";

import { ArrowLeftRight, FlaskConical, GraduationCap } from "lucide-react";
import type { Graduate } from "@/types";
import {
  countdown,
  formatDateTime,
  getCeremonyEnd,
  getCeremonyStart,
  getMeta,
  type JourneyState,
} from "@/lib/data";
import { genderNoun } from "./personalize";

interface JourneyHeaderProps {
  graduate: Graduate;
  journey: JourneyState;
  isNightMode: boolean;
  isSimulated: boolean;
  onSwitch: () => void;
}

export function JourneyHeader({ graduate, journey, isNightMode, isSimulated, onSwitch }: JourneyHeaderProps) {
  const meta = getMeta();
  const ceremony = getCeremonyStart();
  const c = countdown(ceremony, journey.now);
  const pct = Math.round(journey.progress * 100);

  return (
    <header
      className={`sticky top-0 z-30 border-b backdrop-blur-md transition-colors ${
        isNightMode ? "border-white/10 bg-night/85 text-white" : "border-plum/10 bg-plum text-white"
      }`}
    >
      <div className="mx-auto max-w-3xl px-4 pb-3 pt-3">
        <div className="flex items-center gap-3">
          <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-gold text-plum">
            <GraduationCap className="size-6" aria-hidden />
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-base font-bold leading-tight">{graduate.name}</p>
            <p className="truncate text-xs text-white/70">
              {graduate.college} · {graduate.degree} · {genderNoun(graduate)} الدفعة {meta.batch}
            </p>
          </div>
          <button
            type="button"
            onClick={onSwitch}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-white/10 px-3 py-2 text-xs font-medium hover:bg-white/20 focus:outline-none focus:ring-2 focus:ring-gold"
            title="اختر خريجًا تجريبيًا أو أدخل رقمًا جامعيًا"
          >
            <ArrowLeftRight className="size-4" aria-hidden />
            <span className="hidden sm:inline">تبديل الخريج</span>
            <span className="sm:hidden">تبديل</span>
          </button>
        </div>

        <div className="mt-3 flex items-center gap-3">
          <div className="min-w-0 flex-1">
            <div className="mb-1 flex items-center justify-between text-[11px] text-white/70">
              <span>
                تقدّم الرحلة: {journey.doneCount} من {journey.total}
              </span>
              <span>{pct}%</span>
            </div>
            <div
              className="h-2 overflow-hidden rounded-full bg-white/15"
              role="progressbar"
              aria-valuemin={0}
              aria-valuemax={journey.total}
              aria-valuenow={journey.doneCount}
              aria-label="تقدّم الرحلة"
            >
              <div className="h-full rounded-full bg-gold transition-[width] duration-700" style={{ width: `${Math.max(pct, 2)}%` }} />
            </div>
          </div>

          <div className="shrink-0 text-center" aria-live="polite">
            {c.past ? (
              <div className="rounded-xl bg-gold px-3 py-1.5 text-xs font-bold text-plum">
                {journey.now < getCeremonyEnd() ? "الحفل الآن 🎓" : "مبروك التخرج! 🎓"}
              </div>
            ) : (
              <div title={`بداية الحفل: ${formatDateTime(ceremony)}`}>
                <p className="mb-0.5 text-[10px] text-white/60">الحفل بعد</p>
                <div dir="ltr" className="flex items-end gap-1 font-mono tabular-nums">
                  <Unit value={c.days} label="يوم" />
                  <Sep />
                  <Unit value={c.hours} label="ساعة" />
                  <Sep />
                  <Unit value={c.minutes} label="دقيقة" />
                  <Sep />
                  <Unit value={c.seconds} label="ثانية" />
                </div>
              </div>
            )}
          </div>
        </div>

        {isSimulated && (
          <p className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-gold/20 px-2.5 py-0.5 text-[11px] text-gold">
            <FlaskConical className="size-3" aria-hidden />
            وضع المحاكاة: {formatDateTime(journey.now)} ({meta.timezone})
          </p>
        )}
      </div>
    </header>
  );
}

function Unit({ value, label }: { value: number; label: string }) {
  return (
    <span className="flex flex-col items-center">
      <span className="rounded-md bg-white/10 px-1.5 py-0.5 text-sm font-bold leading-none">{String(value).padStart(2, "0")}</span>
      <span className="mt-0.5 font-sans text-[9px] text-white/60">{label}</span>
    </span>
  );
}

function Sep() {
  return <span className="pb-3 text-white/40">:</span>;
}
