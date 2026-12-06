"use client";

import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronRight, GraduationCap, Search, Shuffle, UserRound } from "lucide-react";
import type { CollegeCode, Graduate } from "@/types";
import {
  filterGraduates,
  findGraduateByStudentId,
  getColleges,
  getDegrees,
  getGenders,
  getGraduates,
  getMeta,
  type GenderLabel,
} from "@/lib/data";
import { genderNoun } from "./personalize";

interface OnboardingProps {
  onComplete: (graduate: Graduate) => void;
}

type Step = 0 | 1 | 2 | 3;
const STEP_TITLES = ["أنت…", "كليتك", "درجتك العلمية", "اختر اسمك"];

export function Onboarding({ onComplete }: OnboardingProps) {
  const meta = getMeta();
  const [step, setStep] = useState<Step>(0);
  const [gender, setGender] = useState<GenderLabel | undefined>();
  const [college, setCollege] = useState<CollegeCode | undefined>();
  const [degree, setDegree] = useState<string | undefined>();
  const [query, setQuery] = useState("");

  const colleges = useMemo(() => getColleges(gender), [gender]);
  const degrees = useMemo(() => getDegrees(gender, college), [gender, college]);
  const matches = useMemo(
    () => filterGraduates({ gender, collegeCode: college, degree }),
    [gender, college, degree],
  );
  const filteredMatches = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return matches;
    return matches.filter((g) => g.name.includes(q) || g.student_id.toLowerCase().includes(q) || g.major.includes(q));
  }, [matches, query]);

  const back = () => setStep((s) => (s > 0 ? ((s - 1) as Step) : s));

  return (
    <div className="flex min-h-dvh flex-col bg-plum text-white">
      <div className="mx-auto flex w-full max-w-xl flex-1 flex-col px-5 pb-8 pt-10">
        <header className="mb-8 text-center">
          <span className="mx-auto mb-4 grid size-16 place-items-center rounded-2xl bg-gold text-plum shadow-lg shadow-black/20">
            <GraduationCap className="size-9" aria-hidden />
          </span>
          <h1 className="text-2xl font-bold">رحلة التخرج — الدفعة {meta.batch}</h1>
          <p className="mt-1 text-sm text-white/70">ثلاث خطوات سريعة، ثم ترافقك الرحلة حتى المنصة.</p>
        </header>

        <div className="mb-6 flex items-center gap-2" aria-label="خطوات الإعداد">
          {STEP_TITLES.map((t, i) => (
            <div key={t} className="flex-1">
              <div className={`h-1.5 rounded-full transition-colors ${i <= step ? "bg-gold" : "bg-white/15"}`} />
            </div>
          ))}
        </div>

        <div className="mb-4 flex items-center gap-2">
          {step > 0 && (
            <button
              type="button"
              onClick={back}
              className="grid size-9 place-items-center rounded-full bg-white/10 hover:bg-white/20"
              aria-label="رجوع"
            >
              <ChevronRight className="size-5" aria-hidden />
            </button>
          )}
          <h2 className="text-lg font-semibold">{STEP_TITLES[step]}</h2>
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={step}
            initial={{ opacity: 0, x: -24 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 24 }}
            transition={{ duration: 0.18 }}
            className="flex-1"
          >
            {step === 0 && (
              <div className="grid grid-cols-2 gap-3">
                {getGenders().map((g) => (
                  <OptionCard
                    key={g}
                    selected={gender === g}
                    onClick={() => {
                      setGender(g);
                      setCollege(undefined);
                      setDegree(undefined);
                      setStep(1);
                    }}
                    title={genderNoun({ gender: g })}
                    subtitle={g}
                    big
                  />
                ))}
              </div>
            )}

            {step === 1 && (
              <div className="grid gap-2">
                {colleges.map((c) => (
                  <OptionCard
                    key={c.code}
                    selected={college === c.code}
                    onClick={() => {
                      setCollege(c.code);
                      setDegree(undefined);
                      setStep(2);
                    }}
                    title={c.name}
                    subtitle={c.code}
                  />
                ))}
              </div>
            )}

            {step === 2 && (
              <div className="grid gap-2">
                {degrees.map((d) => (
                  <OptionCard
                    key={d}
                    selected={degree === d}
                    onClick={() => {
                      setDegree(d);
                      setStep(3);
                    }}
                    title={d}
                  />
                ))}
              </div>
            )}

            {step === 3 && (
              <div>
                <label className="relative mb-3 block">
                  <Search className="pointer-events-none absolute inset-y-0 start-3 my-auto size-4 text-white/50" aria-hidden />
                  <input
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="ابحث بالاسم أو الرقم الجامعي"
                    className="w-full rounded-xl bg-white/10 py-3 pe-3 ps-9 text-sm placeholder:text-white/50 focus:outline-none focus:ring-2 focus:ring-gold"
                  />
                </label>
                <ul className="grid max-h-[46dvh] gap-2 overflow-y-auto pe-1">
                  {filteredMatches.map((g) => (
                    <li key={g.graduate_id}>
                      <button
                        type="button"
                        onClick={() => onComplete(g)}
                        className="flex w-full items-center gap-3 rounded-xl bg-white/10 p-3 text-start hover:bg-white/20 focus:outline-none focus:ring-2 focus:ring-gold"
                      >
                        <UserRound className="size-5 shrink-0 text-gold" aria-hidden />
                        <span className="min-w-0 flex-1">
                          <span className="block truncate font-medium">{g.name}</span>
                          <span className="block truncate text-xs text-white/60">{g.major}</span>
                        </span>
                        <span dir="ltr" className="font-mono text-xs text-white/60">
                          {g.student_id}
                        </span>
                      </button>
                    </li>
                  ))}
                  {filteredMatches.length === 0 && (
                    <li className="rounded-xl bg-white/5 p-4 text-center text-sm text-white/60">لا توجد نتائج مطابقة.</li>
                  )}
                </ul>
              </div>
            )}
          </motion.div>
        </AnimatePresence>

        <JudgeQuickPick onPick={onComplete} />
      </div>
    </div>
  );
}

function OptionCard({
  title,
  subtitle,
  selected,
  onClick,
  big,
}: {
  title: string;
  subtitle?: string;
  selected?: boolean;
  onClick: () => void;
  big?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`w-full rounded-2xl border p-4 text-start transition focus:outline-none focus:ring-2 focus:ring-gold ${
        selected ? "border-gold bg-gold/15" : "border-white/10 bg-white/5 hover:bg-white/10"
      } ${big ? "py-8 text-center" : ""}`}
    >
      <span className={`block font-semibold ${big ? "text-2xl" : ""}`}>{title}</span>
      {subtitle && <span className="mt-0.5 block text-xs text-white/60">{subtitle}</span>}
    </button>
  );
}

/** 1-click access for judges: random mock graduate or lookup by student ID. */
export function JudgeQuickPick({ onPick, compact }: { onPick: (g: Graduate) => void; compact?: boolean }) {
  const [studentId, setStudentId] = useState("");
  const [error, setError] = useState(false);
  const all = getGraduates();

  const pickRandom = () => onPick(all[Math.floor(Math.random() * all.length)]);
  const lookup = () => {
    const g = findGraduateByStudentId(studentId);
    if (g) {
      setError(false);
      onPick(g);
    } else setError(true);
  };

  return (
    <div className={`${compact ? "" : "mt-8"} rounded-2xl border border-gold/40 bg-gold/10 p-4`}>
      <p className="mb-3 text-sm font-semibold text-gold">للمحكّمين: جرّب أي خريج تجريبي</p>
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={pickRandom}
          className="inline-flex items-center gap-2 rounded-xl bg-gold px-4 py-2 text-sm font-semibold text-plum hover:brightness-105"
        >
          <Shuffle className="size-4" aria-hidden />
          خريج عشوائي
        </button>
        <form
          className="flex min-w-0 flex-1 gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            lookup();
          }}
        >
          <input
            dir="ltr"
            value={studentId}
            onChange={(e) => {
              setStudentId(e.target.value);
              setError(false);
            }}
            placeholder={all[0]?.student_id ?? "s000000000"}
            aria-label="الرقم الجامعي"
            className={`min-w-0 flex-1 rounded-xl bg-white/10 px-3 py-2 text-center font-mono text-sm text-white placeholder:text-white/40 focus:outline-none focus:ring-2 ${
              error ? "ring-2 ring-red-400" : "focus:ring-gold"
            }`}
          />
          <button type="submit" className="rounded-xl bg-white/15 px-3 py-2 text-sm font-medium text-white hover:bg-white/25">
            افتح
          </button>
        </form>
      </div>
      {error && <p className="mt-2 text-xs text-red-300">لا يوجد خريج بهذا الرقم الجامعي.</p>}
    </div>
  );
}
