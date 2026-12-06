/**
 * Turns a station + graduate into the facts that apply to that graduate only.
 * Labels are UI copy; every value comes from the JSON data via src/lib/data.ts.
 */
import type { Graduate, Station } from "@/types";
import {
  formatLocalDate,
  getGatheringPoint,
  getGenderBlock,
  getMeta,
  isGraduateKey,
  referencedGraduateFields,
  formatTime,
  zonedToEpoch,
} from "@/lib/data";

export const GRADUATE_FIELD_LABELS: Partial<Record<keyof Graduate, string>> = {
  name: "الاسم",
  student_id: "الرقم الجامعي",
  college: "الكلية",
  degree: "الدرجة",
  major: "التخصص",
  gown_pickup_date: "يوم استلام زيّك",
  gown_pickup_location: "موقع استلام زيّك",
  guest_tickets: "عدد دعواتك",
  rehearsal_date: "موعد البروفة",
  ceremony_date: "يوم الحفل",
  seat_zone: "منطقة الجلوس",
  seat_row: "الصف",
  seat_number: "المقعد",
  march_group: "مجموعتك في المسيرة",
  college_order_in_march: "ترتيب كليتك في المسيرة",
  stadium_gate: "بوابة دخولك",
  stadium_exit: "مخرجك",
};

export const GENDER_BLOCK_LABELS: Record<string, string> = {
  window: "مواعيد الاستلام",
  location: "الموقع",
  dress_code: "الزي المعتمد",
  not_allowed: "غير مسموح",
  parking: "موقفك",
  pickup: "محطة ركوب الحافلة",
  stadium_gate: "بوابة دخولك",
  exit: "مخرجك",
  gathering_point: "نقطة التجمع",
};

/** Graduate fields worth showing on each station, beyond those named in its text. */
const STATION_FIELDS: Record<string, (keyof Graduate)[]> = {
  "graduation-status": ["name", "student_id", "college", "degree", "major"],
  "gown-schedule": ["gown_pickup_date"],
  "gown-pickup": ["gown_pickup_date", "gown_pickup_location"],
  invitations: ["guest_tickets"],
  rehearsal: ["rehearsal_date"],
  gate: ["stadium_gate"],
  seating: ["seat_zone", "seat_row", "seat_number"],
  certificate: ["march_group", "college_order_in_march"],
  after: ["stadium_exit"],
};

/** Stations where the derived gathering point applies. */
const GATHERING_STATIONS = new Set(["gate", "buses"]);

export interface Fact {
  key: string;
  label: string;
  value: string;
  /** Visual emphasis: personal facts are highlighted. */
  personal: boolean;
  /** Lists (e.g. not_allowed) render as chips. */
  list?: string[];
  tone?: "warn";
}

export function formatGraduateValue(graduate: Graduate, key: keyof Graduate): string {
  const raw = graduate[key];
  if (key === "rehearsal_date") {
    const meta = getMeta();
    const at = zonedToEpoch(`${raw}T${meta.rehearsal.start}`);
    return `${formatLocalDate(String(raw))}، ${formatTime(at)}`;
  }
  if (key === "gown_pickup_date" || key === "ceremony_date") return formatLocalDate(String(raw));
  return String(raw);
}

/** Facts from the graduate's own record that apply to this station. */
export function personalFacts(station: Station, graduate: Graduate): Fact[] {
  const keys = new Set<keyof Graduate>([
    ...(STATION_FIELDS[station.id] ?? []),
    ...referencedGraduateFields(station),
  ]);
  const facts: Fact[] = [...keys].map((key) => ({
    key,
    label: GRADUATE_FIELD_LABELS[key] ?? key,
    value: formatGraduateValue(graduate, key),
    personal: true,
  }));
  if (GATHERING_STATIONS.has(station.id)) {
    const point = getGatheringPoint(graduate);
    if (point) facts.push({ key: "gathering_point", label: "نقطة تجمعك", value: point, personal: true });
  }
  return facts;
}

/** Facts from the station's male/female block, minus those already shown. */
export function genderFacts(station: Station, graduate: Graduate, shown: Fact[]): Fact[] {
  const block = getGenderBlock(station, graduate);
  if (!block) return [];
  const shownValues = new Set(shown.map((f) => f.value));
  const facts: Fact[] = [];
  for (const [key, value] of Object.entries(block)) {
    const label = GENDER_BLOCK_LABELS[key] ?? key.replace(/_/g, " ");
    if (Array.isArray(value)) {
      const list = value.map(String);
      if (list.length) facts.push({ key, label, value: list.join("، "), list, personal: false, tone: key === "not_allowed" ? "warn" : undefined });
    } else if (typeof value === "string" || typeof value === "number") {
      const text = String(value);
      if (text && !shownValues.has(text)) facts.push({ key, label, value: text, personal: false });
    }
  }
  return facts;
}

/** Splits text on graduate field tokens like "seat_zone" so they can be personalised. */
export type TextPart = { kind: "text"; text: string } | { kind: "field"; key: keyof Graduate; label: string; value: string };

export function personalizeText(text: string, graduate: Graduate): TextPart[] {
  const parts: TextPart[] = [];
  const re = /[a-z]+(?:_[a-z]+)+/g;
  let last = 0;
  for (const m of text.matchAll(re)) {
    const token = m[0];
    if (!isGraduateKey(token)) continue;
    const idx = m.index ?? 0;
    if (idx > last) parts.push({ kind: "text", text: text.slice(last, idx) });
    parts.push({
      kind: "field",
      key: token,
      label: GRADUATE_FIELD_LABELS[token] ?? token,
      value: formatGraduateValue(graduate, token),
    });
    last = idx + token.length;
  }
  if (last < text.length) parts.push({ kind: "text", text: text.slice(last) });
  return parts;
}

export function genderNoun(graduate: Pick<Graduate, "gender">): string {
  return graduate.gender === "ذكر" ? "خريج" : "خريجة";
}
