"use client";

import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Check, RotateCcw, Search, X } from "lucide-react";
import type { Graduate } from "@/types";
import { getGenders, getGraduates, type GenderLabel } from "@/lib/data";
import { JudgeQuickPick } from "./Onboarding";
import { genderNoun } from "./personalize";

interface GraduateSwitcherProps {
  open: boolean;
  current: Graduate;
  onClose: () => void;
  onPick: (graduate: Graduate) => void;
  onRestartOnboarding: () => void;
}

/** "اختر خريجًا تجريبيًا": every mock graduate one click away. */
export function GraduateSwitcher({ open, current, onClose, onPick, onRestartOnboarding }: GraduateSwitcherProps) {
  const [query, setQuery] = useState("");
  const [gender, setGender] = useState<GenderLabel | "all">("all");

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  const list = useMemo(() => {
    const q = query.trim().toLowerCase();
    return getGraduates().filter(
      (g) =>
        (gender === "all" || g.gender === gender) &&
        (!q ||
          g.name.includes(q) ||
          g.student_id.toLowerCase().includes(q) ||
          g.college.includes(q) ||
          g.college_code.toLowerCase().includes(q) ||
          g.degree.includes(q) ||
          g.major.includes(q)),
    );
  }, [query, gender]);

  const pick = (g: Graduate) => {
    onPick(g);
    onClose();
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-50 flex items-end justify-center bg-night/60 backdrop-blur-sm sm:items-center"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="اختيار خريج تجريبي"
            className="flex max-h-[88dvh] w-full max-w-lg flex-col rounded-t-3xl bg-plum p-5 text-white shadow-2xl sm:rounded-3xl"
            initial={{ y: 40 }}
            animate={{ y: 0 }}
            exit={{ y: 40 }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-4 flex items-center justify-between gap-3">
              <h2 className="text-lg font-bold">اختر خريجًا تجريبيًا</h2>
              <button
                type="button"
                onClick={onClose}
                className="grid size-9 place-items-center rounded-full bg-white/10 hover:bg-white/20"
                aria-label="إغلاق"
              >
                <X className="size-5" aria-hidden />
              </button>
            </div>

            <JudgeQuickPick onPick={pick} compact />

            <div className="mt-4 flex gap-2">
              <label className="relative flex-1">
                <Search className="pointer-events-none absolute inset-y-0 start-3 my-auto size-4 text-white/50" aria-hidden />
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="اسم، رقم جامعي، كلية، تخصص…"
                  className="w-full rounded-xl bg-white/10 py-2.5 pe-3 ps-9 text-sm placeholder:text-white/50 focus:outline-none focus:ring-2 focus:ring-gold"
                />
              </label>
            </div>
            <div className="mt-2 flex gap-2" role="radiogroup" aria-label="تصفية">
              {(["all", ...getGenders()] as const).map((g) => (
                <button
                  key={g}
                  type="button"
                  role="radio"
                  aria-checked={gender === g}
                  onClick={() => setGender(g)}
                  className={`rounded-full px-3 py-1 text-xs font-medium ${
                    gender === g ? "bg-gold text-plum" : "bg-white/10 text-white/80 hover:bg-white/20"
                  }`}
                >
                  {g === "all" ? "الكل" : g === "ذكر" ? "الخريجون" : "الخريجات"}
                </button>
              ))}
              <span className="ms-auto self-center text-xs text-white/50">{list.length} خريج</span>
            </div>

            <ul className="mt-3 grid flex-1 gap-1.5 overflow-y-auto pe-1">
              {list.map((g) => {
                const active = g.graduate_id === current.graduate_id;
                return (
                  <li key={g.graduate_id}>
                    <button
                      type="button"
                      onClick={() => pick(g)}
                      className={`flex w-full items-center gap-3 rounded-xl p-2.5 text-start text-sm focus:outline-none focus:ring-2 focus:ring-gold ${
                        active ? "bg-gold/20" : "bg-white/5 hover:bg-white/10"
                      }`}
                    >
                      <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-white/10 text-[10px] font-bold">
                        {g.college_code}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate font-medium">{g.name}</span>
                        <span className="block truncate text-xs text-white/60">
                          {genderNoun(g)} · {g.degree} · {g.major}
                        </span>
                      </span>
                      <span dir="ltr" className="font-mono text-[11px] text-white/50">
                        {g.student_id}
                      </span>
                      {active && <Check className="size-4 text-gold" aria-label="الحالي" />}
                    </button>
                  </li>
                );
              })}
            </ul>

            <button
              type="button"
              onClick={() => {
                onRestartOnboarding();
                onClose();
              }}
              className="mt-4 inline-flex items-center justify-center gap-2 rounded-xl bg-white/10 py-2.5 text-sm hover:bg-white/20"
            >
              <RotateCcw className="size-4" aria-hidden />
              إعادة الإعداد من البداية
            </button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
