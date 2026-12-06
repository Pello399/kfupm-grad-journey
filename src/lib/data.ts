/**
 * Single source of truth for journey data.
 *
 * Everything the UI shows about stations and graduates is read from
 * `src/data/stations.json` and `src/data/mock_graduates.json` through this
 * module. Nothing here hardcodes a station, a date or a graduate.
 */
import stationsRaw from "@/data/stations.json";
import graduatesRaw from "@/data/mock_graduates.json";
import type { CollegeCode, Graduate, Station, StationsPayload } from "@/types";

/* -------------------------------------------------------------------------- */
/*  Loaders                                                                    */
/* -------------------------------------------------------------------------- */

const payload = stationsRaw as StationsPayload;
const graduatesList = graduatesRaw as Graduate[];

const sortedStations: readonly Station[] = [...payload.stations].sort(
  (a, b) => a.order - b.order,
);

export type JourneyMeta = StationsPayload["meta"];
export type GenderLabel = Graduate["gender"];

export function getMeta(): JourneyMeta {
  return payload.meta;
}

/** All stations, sorted by `order`. */
export function getStations(): readonly Station[] {
  return sortedStations;
}

export function getStationById(id: string): Station | undefined {
  return sortedStations.find((s) => s.id === id);
}

export function getGraduates(): readonly Graduate[] {
  return graduatesList;
}

export function getGraduateById(graduateId: string): Graduate | undefined {
  return graduatesList.find((g) => g.graduate_id === graduateId);
}

export function findGraduateByStudentId(studentId: string): Graduate | undefined {
  const needle = studentId.trim().toLowerCase().replace(/^s/, "");
  if (!needle) return undefined;
  return graduatesList.find(
    (g) => g.student_id.toLowerCase().replace(/^s/, "") === needle,
  );
}

/* ----------------------------- Onboarding facets -------------------------- */

function unique<T>(values: T[]): T[] {
  return [...new Set(values)];
}

export function getGenders(): GenderLabel[] {
  return unique(graduatesList.map((g) => g.gender));
}

export interface CollegeOption {
  code: CollegeCode;
  name: string;
  count: number;
}

export function getColleges(gender?: GenderLabel): CollegeOption[] {
  const pool = gender ? graduatesList.filter((g) => g.gender === gender) : graduatesList;
  const byCode = new Map<CollegeCode, CollegeOption>();
  for (const g of pool) {
    const existing = byCode.get(g.college_code);
    if (existing) existing.count += 1;
    else byCode.set(g.college_code, { code: g.college_code, name: g.college, count: 1 });
  }
  return [...byCode.values()];
}

export function getDegrees(gender?: GenderLabel, collegeCode?: CollegeCode): string[] {
  return unique(
    graduatesList
      .filter((g) => (!gender || g.gender === gender) && (!collegeCode || g.college_code === collegeCode))
      .map((g) => g.degree),
  );
}

export function filterGraduates(filter: {
  gender?: GenderLabel;
  collegeCode?: CollegeCode;
  degree?: string;
}): Graduate[] {
  return graduatesList.filter(
    (g) =>
      (!filter.gender || g.gender === filter.gender) &&
      (!filter.collegeCode || g.college_code === filter.collegeCode) &&
      (!filter.degree || g.degree === filter.degree),
  );
}

/* -------------------------------------------------------------------------- */
/*  Gender helpers                                                             */
/* -------------------------------------------------------------------------- */

const MALE: GenderLabel = "ذكر";

export function isMale(graduate: Pick<Graduate, "gender">): boolean {
  return graduate.gender === MALE;
}

/** The male/female block of a station that applies to this graduate. */
export function getGenderBlock(
  station: Station,
  graduate: Graduate,
): Record<string, unknown> | null {
  return isMale(graduate) ? station.male : station.female;
}

/* -------------------------------------------------------------------------- */
/*  Gathering point                                                            */
/* -------------------------------------------------------------------------- */

const GATHERING_KEYS = ["gathering_point", "gathering", "assembly_point", "meeting_point"];

/** The station that tells graduates which stadium gate to walk to. */
export function getGateStation(): Station | undefined {
  return (
    getStationById("gate") ??
    sortedStations.find((s) => s.male && "stadium_gate" in s.male)
  );
}

/**
 * Derives the graduate's gathering point (B54 for men, B60 for women) from
 * stations.json. mock_graduates.json has no `gathering_point` field.
 *
 * Lookup order:
 *  1. An explicit gathering key inside the gate station's male/female block.
 *  2. The list of the buildings nearest the stadium, given in station text as
 *     "أقرب المواقف إلى الاستاد: 54 و59 و60". The male gathering point is the
 *     first building in that list and the female one is the last.
 */
export function getGatheringPoint(graduate: Graduate): string | null {
  const gate = getGateStation();
  const block = gate ? getGenderBlock(gate, graduate) : null;
  if (block) {
    for (const key of GATHERING_KEYS) {
      const value = block[key];
      if (typeof value === "string" && value.trim()) return value;
    }
  }

  // Search the gate station first, then the rest in journey order.
  const ordered = gate ? [gate, ...sortedStations.filter((s) => s !== gate)] : [...sortedStations];
  for (const station of ordered) {
    const texts = [station.summary, station.note ?? "", ...station.steps];
    for (const text of texts) {
      const match = /أقرب المواقف[^:：]*[:：]\s*([\d\s،,و]+)/.exec(text);
      if (!match) continue;
      const buildings = match[1].match(/\d+/g);
      if (!buildings || buildings.length === 0) continue;
      const building = isMale(graduate) ? buildings[0] : buildings[buildings.length - 1];
      return `مبنى ${building}`;
    }
  }
  return null;
}

/* -------------------------------------------------------------------------- */
/*  Timezone engine (Asia/Riyadh, read from meta.timezone)                     */
/* -------------------------------------------------------------------------- */

export const TIMEZONE = payload.meta.timezone;

const dtfCache = new Map<string, Intl.DateTimeFormat>();
function partsFormatter(tz: string): Intl.DateTimeFormat {
  let dtf = dtfCache.get(tz);
  if (!dtf) {
    dtf = new Intl.DateTimeFormat("en-US", {
      timeZone: tz,
      hourCycle: "h23",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    });
    dtfCache.set(tz, dtf);
  }
  return dtf;
}

export interface ZonedParts {
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
  second: number;
}

/** Wall-clock parts of an instant in the journey timezone. */
export function toZonedParts(instant: number, tz: string = TIMEZONE): ZonedParts {
  const out: Record<string, number> = {};
  for (const p of partsFormatter(tz).formatToParts(new Date(instant))) {
    if (p.type !== "literal") out[p.type] = Number(p.value);
  }
  return {
    year: out.year,
    month: out.month,
    day: out.day,
    hour: out.hour === 24 ? 0 : out.hour,
    minute: out.minute,
    second: out.second,
  };
}

function offsetMs(instant: number, tz: string): number {
  const p = toZonedParts(instant, tz);
  const asUtc = Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second);
  return asUtc - Math.floor(instant / 1000) * 1000;
}

/**
 * Converts a local wall-clock string from the data ("2027-04-15T20:00",
 * "2027-04-15", or a date plus "20:00") into a UTC epoch in milliseconds,
 * interpreting it in the journey timezone.
 */
export function zonedToEpoch(local: string, tz: string = TIMEZONE): number {
  const m = /^(\d{4})-(\d{2})-(\d{2})(?:[T ](\d{2}):(\d{2})(?::(\d{2}))?)?$/.exec(local.trim());
  if (!m) {
    const parsed = Date.parse(local);
    if (Number.isNaN(parsed)) throw new Error(`Invalid journey date: ${local}`);
    return parsed;
  }
  const [, y, mo, d, h = "0", mi = "0", s = "0"] = m;
  const guess = Date.UTC(+y, +mo - 1, +d, +h, +mi, +s);
  const first = offsetMs(guess, tz);
  let epoch = guess - first;
  const second = offsetMs(epoch, tz);
  if (second !== first) epoch = guess - second;
  return epoch;
}

/** Epoch → "YYYY-MM-DDTHH:mm" in the journey timezone (for datetime inputs). */
export function epochToZonedInput(instant: number, tz: string = TIMEZONE): string {
  const p = toZonedParts(instant, tz);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${p.year}-${pad(p.month)}-${pad(p.day)}T${pad(p.hour)}:${pad(p.minute)}`;
}

/* ------------------------------- Formatting ------------------------------- */

const LOCALE = "ar-SA-u-ca-gregory-nu-latn";

export function formatDate(instant: number, opts?: Intl.DateTimeFormatOptions): string {
  return new Intl.DateTimeFormat(LOCALE, {
    timeZone: TIMEZONE,
    weekday: "long",
    day: "numeric",
    month: "long",
    ...opts,
  }).format(new Date(instant));
}

export function formatTime(instant: number): string {
  return new Intl.DateTimeFormat(LOCALE, {
    timeZone: TIMEZONE,
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date(instant));
}

export function formatDateTime(instant: number): string {
  return `${formatDate(instant)}، ${formatTime(instant)}`;
}

/** Formats a local date string from the data, e.g. a graduate's pickup date. */
export function formatLocalDate(local: string): string {
  return formatDate(zonedToEpoch(local));
}

export interface Countdown {
  totalMs: number;
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  past: boolean;
}

export function countdown(target: number, now: number): Countdown {
  const diff = target - now;
  const abs = Math.abs(diff);
  return {
    totalMs: diff,
    days: Math.floor(abs / 86_400_000),
    hours: Math.floor((abs % 86_400_000) / 3_600_000),
    minutes: Math.floor((abs % 3_600_000) / 60_000),
    seconds: Math.floor((abs % 60_000) / 1000),
    past: diff <= 0,
  };
}

/** Short Arabic relative phrase: "بعد 3 أيام و4 ساعات" / "منذ 20 دقيقة". */
export function relativePhrase(target: number, now: number): string {
  const c = countdown(target, now);
  const parts: string[] = [];
  if (c.days) parts.push(`${c.days} ${c.days === 1 ? "يوم" : c.days === 2 ? "يومين" : c.days <= 10 ? "أيام" : "يومًا"}`);
  if (c.hours && parts.length < 2) parts.push(`${c.hours} ساعة`);
  if (!c.days && c.minutes && parts.length < 2) parts.push(`${c.minutes} دقيقة`);
  if (parts.length === 0) return c.past ? "الآن" : "خلال أقل من دقيقة";
  return `${c.past ? "منذ" : "بعد"} ${parts.join(" و")}`;
}

/* -------------------------------------------------------------------------- */
/*  Station windows & active-station selection                                 */
/* -------------------------------------------------------------------------- */

export interface StationWindow {
  station: Station;
  opensAt: number;
  closesAt: number;
}

const windows: readonly StationWindow[] = sortedStations.map((station) => ({
  station,
  opensAt: zonedToEpoch(station.opens_at),
  closesAt: zonedToEpoch(station.closes_at),
}));

export function getStationWindows(): readonly StationWindow[] {
  return windows;
}

export function getCeremonyStart(): number {
  return zonedToEpoch(`${payload.meta.ceremony.date}T${payload.meta.ceremony.start}`);
}

/**
 * End of the ceremony: the close of the station that opens when the ceremony
 * starts (the certificate station in the data). Falls back to the start.
 */
export function getCeremonyEnd(): number {
  const start = getCeremonyStart();
  const during = windows.find((w) => w.opensAt === start);
  return during ? during.closesAt : start;
}

export function getRehearsalStart(): number {
  return zonedToEpoch(`${payload.meta.rehearsal.date}T${payload.meta.rehearsal.start}`);
}

export function getRehearsalEnd(): number {
  return zonedToEpoch(`${payload.meta.rehearsal.date}T${payload.meta.rehearsal.end}`);
}

export type StationStatus =
  /** This is the station the graduate should look at right now. */
  | "active"
  /** Window open, but another station is more urgent. */
  | "open"
  /** Window closed, or a later station already closed. */
  | "done"
  /** Window not open yet. */
  | "upcoming";

export type JourneyMode =
  /** Before the first station opens. */
  | "before"
  /** At least one station is open. */
  | "live"
  /** Between windows: nothing open, more to come. */
  | "gap"
  /** Every station is closed. */
  | "after";

export interface JourneyState {
  now: number;
  mode: JourneyMode;
  /** The station to focus on. Always set, also before and after the journey. */
  activeId: string;
  statuses: Record<string, StationStatus>;
  /** 0..1, share of stations done. */
  progress: number;
  doneCount: number;
  total: number;
}

/**
 * Picks the active station at `now` (epoch ms).
 *
 * Windows are half-open: [opens_at, closes_at). Several stations overlap on
 * April 14–15, so open stations are ranked like this:
 *
 *  1. Journey supersession: an open station is set aside once any station
 *     later in the journey has already closed. Example: at 22:30 on April 15
 *     the certificate station has closed, so seating (still open until 23:00)
 *     no longer matters and "after the ceremony" takes over.
 *  2. Earliest deadline first: the open station that closes soonest wins,
 *     because it needs attention first. Example: on April 14 the rehearsal
 *     closes that night, ahead of parking and seating.
 *  3. Ties go to the later station in the journey (it is the newer one).
 *
 * Nothing open: before the first window the first upcoming station is shown
 * (with an "opens in" countdown); in a gap between windows the next upcoming
 * station; after everything closed the last station.
 */
export function computeJourneyState(now: number): JourneyState {
  const statuses: Record<string, StationStatus> = {};
  const total = windows.length;

  const latestClosedOrder = windows.reduce(
    (max, w) => (w.closesAt <= now ? Math.max(max, w.station.order) : max),
    -Infinity,
  );

  const candidates: StationWindow[] = [];
  for (const w of windows) {
    const isOpen = w.opensAt <= now && now < w.closesAt;
    const superseded = w.station.order < latestClosedOrder;
    if (w.closesAt <= now || (isOpen && superseded)) statuses[w.station.id] = "done";
    else if (isOpen) {
      statuses[w.station.id] = "open";
      candidates.push(w);
    } else statuses[w.station.id] = "upcoming";
  }

  let mode: JourneyMode;
  let active: StationWindow;
  if (candidates.length > 0) {
    mode = "live";
    active = [...candidates].sort(
      (a, b) => a.closesAt - b.closesAt || b.station.order - a.station.order,
    )[0];
  } else {
    const upcoming = windows
      .filter((w) => statuses[w.station.id] === "upcoming")
      .sort((a, b) => a.opensAt - b.opensAt || a.station.order - b.station.order);
    if (upcoming.length > 0) {
      const anyStarted = windows.some((w) => w.opensAt <= now);
      mode = anyStarted ? "gap" : "before";
      active = upcoming[0];
    } else {
      mode = "after";
      active = windows[windows.length - 1];
    }
  }

  if (mode === "live") statuses[active.station.id] = "active";

  const doneCount = Object.values(statuses).filter((s) => s === "done").length;
  return {
    now,
    mode,
    activeId: active.station.id,
    statuses,
    doneCount,
    total,
    progress: total === 0 ? 0 : doneCount / total,
  };
}

/* -------------------------------------------------------------------------- */
/*  Personalisation                                                            */
/* -------------------------------------------------------------------------- */

type GraduateKey = keyof Graduate;

const GRADUATE_KEYS = new Set<string>(Object.keys(graduatesList[0] ?? {}));

/** Graduate fields named in a station's text, e.g. "(seat_zone)". */
export function referencedGraduateFields(station: Station): GraduateKey[] {
  const text = [station.summary, ...station.steps, station.note ?? ""].join(" ");
  const found = new Set<GraduateKey>();
  for (const token of text.match(/[a-z]+(?:_[a-z]+)+/g) ?? []) {
    if (GRADUATE_KEYS.has(token)) found.add(token as GraduateKey);
  }
  return [...found];
}

export function isGraduateKey(token: string): token is GraduateKey {
  return GRADUATE_KEYS.has(token);
}
