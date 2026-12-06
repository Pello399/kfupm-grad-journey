"use client";

import { useRef, type ReactNode } from "react";
import { motion } from "framer-motion";
import { Check } from "lucide-react";
import { celebrate } from "@/lib/celebrate";

export type CheckState = Record<string, boolean>;

interface ChecklistProps {
  title: string;
  icon: ReactNode;
  idPrefix: string;
  items: ReactNode[];
  checks: CheckState;
  onChange: (next: CheckState) => void;
  isNightMode: boolean;
  doneLabel: string;
}

/** A checklist saved per graduate in localStorage; confetti when it completes. */
export function Checklist({ title, icon, idPrefix, items, checks, onChange, isNightMode, doneLabel }: ChecklistProps) {
  const ref = useRef<HTMLDivElement>(null);
  const ids = items.map((_, i) => `${idPrefix}:${i}`);
  const doneCount = ids.filter((id) => checks[id]).length;
  const complete = ids.length > 0 && doneCount === ids.length;

  const toggle = (id: string) => {
    const next = { ...checks, [id]: !checks[id] };
    if (!next[id]) delete next[id];
    onChange(next);
    const nowComplete = ids.every((x) => next[x]);
    if (nowComplete && !complete) celebrate(ref.current);
  };

  return (
    <section ref={ref} aria-label={title}>
      <div className="mb-2 flex items-center justify-between">
        <h3 className={`flex items-center gap-2 text-sm font-semibold ${isNightMode ? "text-gold" : "text-plum"}`}>
          {icon}
          {title}
        </h3>
        <span className={`text-xs tabular-nums ${isNightMode ? "text-white/60" : "text-plum/60"}`}>
          {doneCount}/{ids.length}
        </span>
      </div>
      <ul className="grid gap-1.5">
        {items.map((item, i) => {
          const id = ids[i];
          const checked = !!checks[id];
          return (
            <li key={id}>
              <button
                type="button"
                role="checkbox"
                aria-checked={checked}
                onClick={() => toggle(id)}
                className={`flex w-full items-start gap-3 rounded-xl p-2.5 text-start text-sm transition focus:outline-none focus:ring-2 focus:ring-gold ${
                  isNightMode ? "hover:bg-white/5" : "hover:bg-plum/[0.04]"
                }`}
              >
                <motion.span
                  animate={{ scale: checked ? [1, 1.2, 1] : 1 }}
                  transition={{ duration: 0.25 }}
                  className={`mt-0.5 grid size-5 shrink-0 place-items-center rounded-md border-2 ${
                    checked
                      ? "border-gold bg-gold text-plum"
                      : isNightMode
                        ? "border-white/30"
                        : "border-plum/30"
                  }`}
                >
                  {checked && <Check className="size-3.5" strokeWidth={3} aria-hidden />}
                </motion.span>
                <span className={checked ? "opacity-55 line-through decoration-gold/70" : ""}>{item}</span>
              </button>
            </li>
          );
        })}
      </ul>
      {complete && (
        <motion.p
          initial={{ opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          className={`mt-2 rounded-xl bg-gold/20 px-3 py-2 text-center text-xs font-semibold ${
            isNightMode ? "text-gold" : "text-plum"
          }`}
        >
          {doneLabel}
        </motion.p>
      )}
    </section>
  );
}
