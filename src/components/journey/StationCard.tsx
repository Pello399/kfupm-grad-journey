"use client";

import type { ReactNode } from "react";
import {
  Backpack,
  Ban,
  CalendarClock,
  ExternalLink,
  Info,
  ListChecks,
  MapPin,
  ScrollText,
  Sparkles,
  Users,
} from "lucide-react";
import type { Graduate, Station } from "@/types";
import {
  formatDateTime,
  relativePhrase,
  zonedToEpoch,
  type StationStatus,
  type StationWindow,
} from "@/lib/data";
import { Checklist, type CheckState } from "./Checklist";
import { genderFacts, personalFacts, personalizeText, type Fact } from "./personalize";
import { PluginSlot } from "./slots/PluginSlot";
import { STATION_SLOTS } from "./slots/registry";

interface StationCardProps {
  graduate: Graduate;
  station: Station;
  window: StationWindow;
  status: StationStatus;
  now: number;
  total: number;
  isNightMode: boolean;
  checks: CheckState;
  onChecksChange: (next: CheckState) => void;
}

const GUEST_LABELS: Record<string, string> = {
  arrival: "وصول الضيوف",
  stadium_gates: "بوابات دخول الضيوف",
  activities: "الفعاليات",
};

export function StationCard({
  graduate,
  station,
  window: win,
  status,
  now,
  total,
  isNightMode,
  checks,
  onChecksChange,
}: StationCardProps) {
  const night = isNightMode;
  const personal = personalFacts(station, graduate);
  const generic = genderFacts(station, graduate, personal);
  const slots = STATION_SLOTS[station.id] ?? [];
  const muted = night ? "text-white/65" : "text-plum/65";
  const surface = night ? "bg-white/[0.04] border-white/10" : "bg-white border-plum/10";

  const deadlineAt = station.next_deadline ? zonedToEpoch(station.next_deadline.at) : null;

  return (
    <article
      className={`rounded-3xl border p-5 shadow-sm sm:p-6 ${
        night ? "border-white/10 bg-white/[0.06] text-white shadow-black/30" : "border-plum/10 bg-white text-ink shadow-plum/5"
      }`}
      aria-labelledby={`station-${station.id}-title`}
    >
      {/* Header */}
      <div className="mb-3 flex flex-wrap items-center gap-2 text-xs">
        <span className={`rounded-full px-2.5 py-1 font-medium ${night ? "bg-white/10 text-white/80" : "bg-plum/5 text-plum/80"}`}>
          {station.phase}
        </span>
        <span className={muted}>
          المحطة {station.order} من {total}
        </span>
        <StatusBadge status={status} opensAt={win.opensAt} now={now} night={night} />
      </div>

      <h2 id={`station-${station.id}-title`} className={`text-2xl font-bold ${night ? "text-white" : "text-plum"}`}>
        {station.title}
      </h2>
      <p className={`mt-1 text-base font-medium ${night ? "text-gold" : "text-plum/80"}`}>{station.question}</p>

      <p className={`mt-4 text-[15px] leading-7 ${night ? "text-white/85" : "text-ink/85"}`}>
        <Personalized text={station.summary} graduate={graduate} />
      </p>

      {/* Personal facts */}
      {personal.length > 0 && (
        <section className="mt-5" aria-label="بياناتك في هذه المحطة">
          <h3 className={`mb-2 flex items-center gap-2 text-sm font-semibold ${night ? "text-gold" : "text-plum"}`}>
            <Sparkles className="size-4" aria-hidden />
            خاص بك
          </h3>
          <dl className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {personal.map((f) => (
              <FactTile key={f.key} fact={f} night={night} />
            ))}
          </dl>
        </section>
      )}

      {generic.length > 0 && (
        <section className="mt-4 grid gap-2" aria-label="تفاصيل فئتك">
          {generic.map((f) =>
            f.list ? (
              <div key={f.key} className={`rounded-2xl border p-3 ${surface}`}>
                <p className={`mb-2 flex items-center gap-1.5 text-xs font-semibold ${f.tone === "warn" ? "text-red-500" : muted}`}>
                  {f.tone === "warn" && <Ban className="size-3.5" aria-hidden />}
                  {f.label}
                </p>
                <ul className="flex flex-wrap gap-1.5">
                  {f.list.map((item) => (
                    <li
                      key={item}
                      className={`rounded-full px-2.5 py-1 text-xs ${
                        f.tone === "warn"
                          ? night
                            ? "bg-red-500/15 text-red-200"
                            : "bg-red-50 text-red-700"
                          : night
                            ? "bg-white/10"
                            : "bg-plum/5"
                      }`}
                    >
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            ) : (
              <div key={f.key} className={`rounded-2xl border p-3 ${surface}`}>
                <p className={`text-xs font-semibold ${muted}`}>{f.label}</p>
                <p className="mt-0.5 text-sm leading-6">{f.value}</p>
              </div>
            ),
          )}
        </section>
      )}

      {station.location && (
        <p className={`mt-4 flex items-center gap-2 text-sm ${muted}`}>
          <MapPin className="size-4 shrink-0 text-gold" aria-hidden />
          {station.location}
        </p>
      )}

      {/* Steps */}
      {station.steps.length > 0 && (
        <div className={`mt-5 rounded-2xl border p-3 ${surface}`}>
          <Checklist
            title="خطواتك"
            icon={<ListChecks className="size-4" aria-hidden />}
            idPrefix={`${station.id}:step`}
            items={station.steps.map((s) => (
              <Personalized key={s} text={s} graduate={graduate} />
            ))}
            checks={checks}
            onChange={onChecksChange}
            isNightMode={night}
            doneLabel="أنجزت خطوات هذه المحطة ✨"
          />
        </div>
      )}

      {/* Bring */}
      {station.bring.length > 0 && (
        <div className={`mt-3 rounded-2xl border p-3 ${surface}`}>
          <Checklist
            title="ماذا أحضر؟"
            icon={<Backpack className="size-4" aria-hidden />}
            idPrefix={`${station.id}:bring`}
            items={station.bring}
            checks={checks}
            onChange={onChecksChange}
            isNightMode={night}
            doneLabel="كل شيء جاهز، أحسنت! 🎉"
          />
        </div>
      )}

      {/* Rules */}
      {station.rules && station.rules.length > 0 && (
        <Callout icon={<ScrollText className="size-4" aria-hidden />} title="تعليمات مهمة" night={night}>
          <ul className="grid list-disc gap-1 ps-5">
            {station.rules.map((r) => (
              <li key={r}>{r}</li>
            ))}
          </ul>
        </Callout>
      )}

      {/* Guests */}
      {station.guests && Object.keys(station.guests).length > 0 && (
        <details className={`group mt-3 rounded-2xl border p-3 ${surface}`}>
          <summary className={`flex cursor-pointer list-none items-center gap-2 text-sm font-semibold ${night ? "text-gold" : "text-plum"}`}>
            <Users className="size-4" aria-hidden />
            لضيوفك
            <span className={`ms-auto text-xs font-normal ${muted} group-open:hidden`}>عرض</span>
          </summary>
          <dl className="mt-3 grid gap-3 text-sm">
            {Object.entries(station.guests).map(([key, value]) => (
              <div key={key}>
                <dt className={`text-xs font-semibold ${muted}`}>{GUEST_LABELS[key] ?? key.replace(/_/g, " ")}</dt>
                <dd className="mt-0.5 leading-6">
                  {typeof value === "object" && value !== null ? (
                    <ul className="grid gap-1">
                      {Object.entries(value as Record<string, unknown>).map(([k, v]) => (
                        <li key={k} className="flex justify-between gap-3">
                          <span>{k}</span>
                          <span className="font-medium">{String(v)}</span>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    String(value)
                  )}
                </dd>
              </div>
            ))}
          </dl>
        </details>
      )}

      {station.note && (
        <Callout icon={<Info className="size-4" aria-hidden />} title="ملاحظة" night={night}>
          {station.note}
        </Callout>
      )}

      {/* Plug-in slots (stations 6–11) */}
      {slots.length > 0 && (
        <div className="mt-5 grid gap-3">
          {slots.map((name) => (
            <PluginSlot key={name} name={name} graduate={graduate} station={station} isNightMode={night} />
          ))}
        </div>
      )}

      {/* Deadline */}
      {station.next_deadline && deadlineAt !== null && (
        <div
          className={`mt-5 flex items-center gap-3 rounded-2xl p-3 ${
            night ? "bg-gold/10 text-white" : "bg-gold/15 text-plum"
          }`}
        >
          <CalendarClock className="size-5 shrink-0 text-gold" aria-hidden />
          <div className="min-w-0 flex-1 text-sm">
            <p className="font-semibold">{station.next_deadline.label}</p>
            <p className={`text-xs ${muted}`}>{formatDateTime(deadlineAt)}</p>
          </div>
          <span className="shrink-0 text-xs font-semibold">
            {deadlineAt > now ? relativePhrase(deadlineAt, now) : "انتهى"}
          </span>
        </div>
      )}

      {/* Links */}
      {station.links.length > 0 && (
        <div className="mt-4 flex flex-wrap gap-2">
          {station.links.map((l) => (
            <a
              key={l.url}
              href={l.url}
              target="_blank"
              rel="noopener noreferrer"
              className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-sm font-semibold transition focus:outline-none focus:ring-2 focus:ring-gold ${
                night ? "bg-gold text-plum hover:brightness-105" : "bg-plum text-white hover:bg-plum/90"
              }`}
            >
              {l.label}
              <ExternalLink className="size-3.5" aria-hidden />
            </a>
          ))}
        </div>
      )}

      <footer className={`mt-6 border-t pt-3 text-[11px] leading-5 ${night ? "border-white/10 text-white/45" : "border-plum/10 text-plum/45"}`}>
        <p>
          متاحة من {formatDateTime(win.opensAt)} إلى {formatDateTime(win.closesAt)}
        </p>
        <p>المصدر: {station.source}</p>
      </footer>
    </article>
  );
}

function StatusBadge({ status, opensAt, now, night }: { status: StationStatus; opensAt: number; now: number; night: boolean }) {
  const base = "rounded-full px-2.5 py-1 font-semibold";
  switch (status) {
    case "active":
      return <span className={`${base} bg-gold text-plum`}>محطتك الآن</span>;
    case "open":
      return <span className={`${base} ${night ? "bg-white/15 text-white" : "bg-gold/25 text-plum"}`}>مفتوحة</span>;
    case "done":
      return <span className={`${base} ${night ? "bg-white/10 text-white/60" : "bg-plum/10 text-plum/60"}`}>انتهت</span>;
    default:
      return (
        <span className={`${base} ${night ? "bg-white/10 text-white/70" : "bg-plum/5 text-plum/70"}`}>
          تفتح {relativePhrase(opensAt, now)}
        </span>
      );
  }
}

function FactTile({ fact, night }: { fact: Fact; night: boolean }) {
  return (
    <div className={`rounded-2xl p-3 ${night ? "bg-gold/10" : "bg-gold/15"}`}>
      <dt className={`text-[11px] font-medium ${night ? "text-gold/90" : "text-plum/70"}`}>{fact.label}</dt>
      <dd className={`mt-0.5 text-sm font-bold leading-6 ${night ? "text-white" : "text-plum"}`}>{fact.value}</dd>
    </div>
  );
}

function Callout({ icon, title, children, night }: { icon: ReactNode; title: string; children: ReactNode; night: boolean }) {
  return (
    <div className={`mt-3 rounded-2xl border-s-4 border-gold p-3 text-sm leading-6 ${night ? "bg-white/[0.04]" : "bg-mist"}`}>
      <p className={`mb-1 flex items-center gap-2 font-semibold ${night ? "text-gold" : "text-plum"}`}>
        {icon}
        {title}
      </p>
      {children}
    </div>
  );
}

function Personalized({ text, graduate }: { text: string; graduate: Graduate }) {
  return (
    <>
      {personalizeText(text, graduate).map((part, i) =>
        part.kind === "text" ? (
          <span key={i}>{part.text}</span>
        ) : (
          <mark key={i} className="rounded-md bg-gold/30 px-1 font-semibold text-inherit">
            {part.label} {part.value}
          </mark>
        ),
      )}
    </>
  );
}
