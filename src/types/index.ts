export type CollegeCode = "CEP" | "CCM" | "KBS" | "CDB" | "CCH" | "CPG";

export interface Graduate {
  graduate_id: string;
  student_id: string;
  name: string;
  gender: "ذكر" | "أنثى";
  college: string;
  college_code: CollegeCode;
  degree: string;
  major: string;
  march_group: "الخريجون" | "الخريجات دراسات عليا" | "الخريجات بكالوريوس";
  college_order_in_march: number;
  seat_zone: string;
  seat_row: number;
  seat_number: number;
  guest_tickets: number;
  gown_pickup_date: string;
  gown_pickup_location: string;
  rehearsal_date: string;
  ceremony_date: string;
  stadium_gate: string;
  stadium_exit: string;
}

export interface StationLink {
  label: string;
  url: string;
}

export interface Station {
  id: string;
  order: number;
  phase: "قبل الحفل" | "البروفة والوصول" | "داخل الاستاد وبعده";
  title: string;
  question: string;
  opens_at: string;
  closes_at: string;
  summary: string;
  steps: string[];
  male: Record<string, unknown> | null;
  female: Record<string, unknown> | null;
  location: string;
  bring: string[];
  next_deadline: { label: string; at: string } | null;
  links: StationLink[];
  rules?: string[];
  guests?: Record<string, unknown>;
  note?: string;
  source: string;
}

export interface StationsPayload {
  meta: {
    batch: number;
    note: string;
    ceremony: { date: string; start: string; venue: string };
    rehearsal: { date: string; start: string; end: string };
    timezone: string;
    stadium_gates: { id: number; name: string }[];
    stadium_exits: string[];
  };
  stations: Station[];
}