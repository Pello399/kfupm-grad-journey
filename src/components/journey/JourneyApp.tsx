"use client";

import { useEffect, useEffectEvent, useMemo, useState } from "react";
import { AnimatePresence, motion, type PanInfo } from "framer-motion";
import { ChevronLeft, ChevronRight, GraduationCap, Hourglass, LocateFixed, PartyPopper } from "lucide-react";
import type { Graduate } from "@/types";
import {
  computeJourneyState,
  getCeremonyEnd,
  getCeremonyStart,
  getGraduateById,
  getMeta,
  getStationById,
  getStationWindows,
  getStations,
  relativePhrase,
  type JourneyState,
} from "@/lib/data";
import { useIsSimulated, useJourneyNow } from "@/lib/clock";
import { useStoredState } from "@/lib/storage";
import type { CheckState } from "./Checklist";
import { DateSimulator } from "./DateSimulator";
import { GraduateSwitcher } from "./GraduateSwitcher";
import { JourneyHeader } from "./JourneyHeader";
import { Onboarding } from "./Onboarding";
import { StationCard } from "./StationCard";
import { StationTimeline } from "./StationTimeline";

const EMPTY_CHECKS: CheckState = {};
const SWIPE_PX = 70;
/** Night theme from shortly before the ceremony until a little after it ends. */
const NIGHT_LEAD_MS = 2 * 3_600_000;
const NIGHT_TAIL_MS = 3 * 3_600_000;

export function JourneyApp() {
  const now = useJourneyNow();
  const isSimulated = useIsSimulated();
  const [graduateId, setGraduateId, ready] = useStoredState<string | null>("graduate", null);
  const graduate = graduateId ? getGraduateById(graduateId) : undefined;

  if (!ready || now === null) return <Splash />;

  if (!graduate) {
    return (
      <>
        <Onboarding onComplete={(g) => setGraduateId(g.graduate_id)} />
        <DateSimulator now={now} isSimulated={isSimulated} activeTitle={activeTitle(now)} onJump={() => {}} />
      </>
    );
  }

  return (
    <Journey
      key={graduate.graduate_id}
      graduate={graduate}
      now={now}
      isSimulated={isSimulated}
      onPick={(g) => setGraduateId(g.graduate_id)}
      onRestart={() => setGraduateId(null)}
    />
  );
}

function activeTitle(now: number): string {
  return getStationById(computeJourneyState(now).activeId)?.title ?? "";
}

interface JourneyProps {
  graduate: Graduate;
  now: number;
  isSimulated: boolean;
  onPick: (g: Graduate) => void;
  onRestart: () => void;
}

function Journey({ graduate, now, isSimulated, onPick, onRestart }: JourneyProps) {
  const stations = getStations();
  const windows = getStationWindows();
  const journey = useMemo(() => computeJourneyState(now), [now]);

  /** null = follow the active station as time moves. */
  const [pinnedId, setPinnedId] = useState<string | null>(null);
  const [direction, setDirection] = useState(0);
  const [switcherOpen, setSwitcherOpen] = useState(false);
  const [checks, setChecks] = useStoredState<CheckState>(`checks.${graduate.graduate_id}`, EMPTY_CHECKS);

  const selectedId = pinnedId ?? journey.activeId;
  const index = Math.max(0, stations.findIndex((s) => s.id === selectedId));
  const station = stations[index];
  const win = windows.find((w) => w.station.id === station.id)!;

  const isNightMode = now >= getCeremonyStart() - NIGHT_LEAD_MS && now < getCeremonyEnd() + NIGHT_TAIL_MS;

  const select = (id: string) => {
    const target = stations.findIndex((s) => s.id === id);
    setDirection(target >= index ? 1 : -1);
    setPinnedId(id === journey.activeId ? null : id);
  };

  const go = (delta: 1 | -1) => {
    const next = stations[index + delta];
    if (next) select(next.id);
  };

  const onKey = useEffectEvent((e: KeyboardEvent) => {
    const t = e.target as HTMLElement | null;
    if (t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.isContentEditable)) return;
    // RTL: the next station sits to the left.
    if (e.key === "ArrowLeft") go(1);
    if (e.key === "ArrowRight") go(-1);
  });

  useEffect(() => {
    const handler = (e: KeyboardEvent) => onKey(e);
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, []);

  const onDragEnd = (_: unknown, info: PanInfo) => {
    // RTL: dragging the card to the right reveals the next station on the left.
    if (info.offset.x > SWIPE_PX) go(1);
    else if (info.offset.x < -SWIPE_PX) go(-1);
  };

  const night = isNightMode;

  return (
    <div className={`min-h-dvh pb-28 transition-colors duration-700 ${night ? "bg-night text-white" : "bg-mist text-ink"}`}>
      <JourneyHeader
        graduate={graduate}
        journey={journey}
        isNightMode={night}
        isSimulated={isSimulated}
        onSwitch={() => setSwitcherOpen(true)}
      />

      <div className="mx-auto max-w-3xl">
        <StationTimeline
          stations={stations}
          statuses={journey.statuses}
          activeId={journey.activeId}
          selectedId={station.id}
          isNightMode={night}
          onSelect={select}
        />

        <div className="px-4">
          <ModeBanner journey={journey} night={night} />

          {pinnedId && pinnedId !== journey.activeId && (
            <button
              type="button"
              onClick={() => {
                setDirection(stations.findIndex((s) => s.id === journey.activeId) >= index ? 1 : -1);
                setPinnedId(null);
              }}
              className={`mb-3 inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-semibold ${
                night ? "bg-gold/15 text-gold" : "bg-gold/25 text-plum"
              }`}
            >
              <LocateFixed className="size-3.5" aria-hidden />
              العودة إلى محطتك الآن: {getStationById(journey.activeId)?.title}
            </button>
          )}

          <div className="relative overflow-x-clip">
            <AnimatePresence mode="popLayout" initial={false} custom={direction}>
              <motion.div
                key={station.id}
                custom={direction}
                variants={{
                  enter: (d: number) => ({ opacity: 0, x: d >= 0 ? -60 : 60 }),
                  center: { opacity: 1, x: 0 },
                  exit: (d: number) => ({ opacity: 0, x: d >= 0 ? 60 : -60 }),
                }}
                initial="enter"
                animate="center"
                exit="exit"
                transition={{ duration: 0.22, ease: "easeOut" }}
                drag="x"
                dragDirectionLock
                dragConstraints={{ left: 0, right: 0 }}
                dragElastic={0.18}
                onDragEnd={onDragEnd}
                style={{ touchAction: "pan-y" }}
              >
                <StationCard
                  graduate={graduate}
                  station={station}
                  window={win}
                  status={journey.statuses[station.id]}
                  now={now}
                  total={journey.total}
                  isNightMode={night}
                  checks={checks}
                  onChecksChange={setChecks}
                />
              </motion.div>
            </AnimatePresence>
          </div>

          <div className="mt-4 flex items-center justify-between gap-3">
            <NavButton
              disabled={index === 0}
              onClick={() => go(-1)}
              night={night}
              label="السابقة"
              icon={<ChevronRight className="size-4" aria-hidden />}
              title={stations[index - 1]?.title}
            />
            <span className={`text-xs ${night ? "text-white/50" : "text-plum/50"}`}>اسحب البطاقة للتنقل</span>
            <NavButton
              disabled={index === stations.length - 1}
              onClick={() => go(1)}
              night={night}
              label="التالية"
              icon={<ChevronLeft className="size-4" aria-hidden />}
              title={stations[index + 1]?.title}
              trailing
            />
          </div>
        </div>
      </div>

      <GraduateSwitcher
        open={switcherOpen}
        current={graduate}
        onClose={() => setSwitcherOpen(false)}
        onPick={onPick}
        onRestartOnboarding={onRestart}
      />

      <DateSimulator
        now={now}
        isSimulated={isSimulated}
        activeTitle={getStationById(journey.activeId)?.title ?? ""}
        onJump={() => setPinnedId(null)}
      />
    </div>
  );
}

function NavButton({
  disabled,
  onClick,
  night,
  label,
  icon,
  title,
  trailing,
}: {
  disabled: boolean;
  onClick: () => void;
  night: boolean;
  label: string;
  icon: React.ReactNode;
  title?: string;
  trailing?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={`inline-flex min-w-0 items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-medium transition focus:outline-none focus:ring-2 focus:ring-gold disabled:opacity-30 ${
        night ? "bg-white/10 hover:bg-white/15" : "bg-white text-plum shadow-sm hover:bg-plum/5"
      }`}
    >
      {!trailing && icon}
      <span className="truncate">
        {label}
        {title && <span className="hidden sm:inline"> · {title}</span>}
      </span>
      {trailing && icon}
    </button>
  );
}

function ModeBanner({ journey, night }: { journey: JourneyState; night: boolean }) {
  const meta = getMeta();
  const win = getStationWindows().find((w) => w.station.id === journey.activeId);
  if (journey.mode === "live" || !win) return null;

  const base = `mb-3 flex items-center gap-3 rounded-2xl p-3 text-sm ${night ? "bg-white/5" : "bg-white shadow-sm"}`;
  if (journey.mode === "after") {
    return (
      <div className={base}>
        <PartyPopper className="size-5 shrink-0 text-gold" aria-hidden />
        <p>انتهت رحلة الدفعة {meta.batch}. مبروك التخرج، ونتمنى لك مستقبلًا مشرقًا!</p>
      </div>
    );
  }
  return (
    <div className={base}>
      <Hourglass className="size-5 shrink-0 text-gold" aria-hidden />
      <p>
        {journey.mode === "before" ? "رحلتك لم تبدأ بعد. " : "لا توجد محطة مفتوحة الآن. "}
        تفتح محطة <strong>{win.station.title}</strong> {relativePhrase(win.opensAt, journey.now)}.
      </p>
    </div>
  );
}

function Splash() {
  return (
    <div className="grid min-h-dvh place-items-center bg-plum text-white">
      <div className="flex flex-col items-center gap-3">
        <span className="grid size-16 animate-pulse place-items-center rounded-2xl bg-gold text-plum">
          <GraduationCap className="size-9" aria-hidden />
        </span>
        <p className="text-sm text-white/70">جارٍ تجهيز رحلتك…</p>
      </div>
    </div>
  );
}
