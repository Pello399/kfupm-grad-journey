"use client";

import { Puzzle } from "lucide-react";
import { SLOT_COMPONENTS, SLOT_META, type JourneySlotProps, type SlotName } from "./registry";

interface PluginSlotProps extends JourneySlotProps {
  name: SlotName;
}

/** Renders a registered plug-in component, or a clean placeholder until it lands. */
export function PluginSlot({ name, graduate, station, isNightMode }: PluginSlotProps) {
  const Component = SLOT_COMPONENTS[name];
  if (Component) {
    return (
      <div data-slot={name} className="overflow-hidden rounded-2xl">
        <Component graduate={graduate} station={station} isNightMode={isNightMode} />
      </div>
    );
  }

  const meta = SLOT_META[name];
  return (
    <div
      data-slot={name}
      className={`flex items-center gap-3 rounded-2xl border-2 border-dashed p-4 ${
        isNightMode ? "border-white/15 bg-white/5 text-white/70" : "border-plum/15 bg-plum/[0.03] text-plum/70"
      }`}
    >
      <span
        className={`grid size-10 shrink-0 place-items-center rounded-xl ${
          isNightMode ? "bg-gold/15 text-gold" : "bg-gold/20 text-plum"
        }`}
      >
        <Puzzle className="size-5" aria-hidden />
      </span>
      <div className="min-w-0 text-start">
        <p className="text-sm font-semibold">{meta.title}</p>
        <p className="text-xs opacity-80">{meta.hint} · قريبًا</p>
        <p dir="ltr" className="mt-1 truncate text-end font-mono text-[10px] opacity-50">
          &lt;{name} /&gt; · {meta.folder}
        </p>
      </div>
    </div>
  );
}
