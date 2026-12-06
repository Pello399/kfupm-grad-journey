"use client";

import { useEffect, useRef } from "react";
import { Check } from "lucide-react";
import type { Station } from "@/types";
import type { StationStatus } from "@/lib/data";

interface StationTimelineProps {
  stations: readonly Station[];
  statuses: Record<string, StationStatus>;
  activeId: string;
  selectedId: string;
  isNightMode: boolean;
  onSelect: (id: string) => void;
}

/** Horizontal, swipeable rail of all stations, grouped by phase. */
export function StationTimeline({ stations, statuses, activeId, selectedId, isNightMode, onSelect }: StationTimelineProps) {
  const railRef = useRef<HTMLOListElement>(null);

  useEffect(() => {
    const el = railRef.current?.querySelector<HTMLElement>(`[data-station="${selectedId}"]`);
    el?.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
  }, [selectedId]);

  return (
    <nav aria-label="محطات الرحلة" className="relative">
      <ol
        ref={railRef}
        className="no-scrollbar flex snap-x snap-mandatory gap-2 overflow-x-auto scroll-px-4 px-4 py-3"
      >
        {stations.map((s, i) => {
          const status = statuses[s.id];
          const selected = s.id === selectedId;
          const isActive = s.id === activeId;
          const newPhase = i === 0 || stations[i - 1].phase !== s.phase;
          return (
            <li key={s.id} data-station={s.id} className="flex shrink-0 snap-center items-end gap-2">
              {newPhase && i !== 0 && (
                <span aria-hidden className={`mb-5 h-8 w-px ${isNightMode ? "bg-white/15" : "bg-plum/15"}`} />
              )}
              <div className="flex flex-col items-start">
                {newPhase && (
                  <span className={`mb-1 ps-1 text-[10px] font-semibold ${isNightMode ? "text-gold/80" : "text-plum/60"}`}>
                    {s.phase}
                  </span>
                )}
                <button
                  type="button"
                  onClick={() => onSelect(s.id)}
                  aria-current={selected ? "step" : undefined}
                  className={`group flex items-center gap-2 rounded-2xl border px-3 py-2 text-start text-sm transition focus:outline-none focus:ring-2 focus:ring-gold ${chipClass(
                    status,
                    selected,
                    isNightMode,
                  )}`}
                >
                  <span className={`relative grid size-7 shrink-0 place-items-center rounded-full text-xs font-bold ${dotClass(status, isNightMode)}`}>
                    {status === "done" ? <Check className="size-4" aria-label="منتهية" /> : s.order}
                    {isActive && (
                      <span className="absolute -inset-1 animate-ping rounded-full border-2 border-gold/60" aria-hidden />
                    )}
                  </span>
                  <span className="whitespace-nowrap font-medium">{s.title}</span>
                </button>
              </div>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

function chipClass(status: StationStatus, selected: boolean, night: boolean): string {
  if (selected) return night ? "border-gold bg-gold/15 text-white" : "border-plum bg-plum text-white shadow-md shadow-plum/20";
  if (status === "active") return night ? "border-gold/60 bg-white/5 text-white" : "border-gold bg-white text-plum";
  if (status === "done") return night ? "border-white/10 bg-white/5 text-white/50" : "border-plum/10 bg-white/60 text-plum/50";
  return night ? "border-white/10 bg-white/5 text-white/80" : "border-plum/10 bg-white text-plum/80";
}

function dotClass(status: StationStatus, night: boolean): string {
  if (status === "active") return "bg-gold text-plum";
  if (status === "done") return night ? "bg-white/10 text-gold" : "bg-plum/10 text-plum";
  if (status === "open") return night ? "bg-white/15 text-white" : "bg-gold/25 text-plum";
  return night ? "bg-white/10 text-white/60" : "bg-plum/5 text-plum/60";
}
