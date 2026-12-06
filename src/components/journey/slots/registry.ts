/**
 * Plug-in points for components owned by other agents.
 *
 * To plug a component in, its owner adds one line to SLOT_COMPONENTS, e.g.
 *
 *   import dynamic from "next/dynamic";
 *   StadiumView: dynamic(() => import("@/components/stadium/StadiumView"), { ssr: false }),
 *
 * Every slot component receives the shared contract from CLAUDE.md:
 * `{ graduate, station, isNightMode? }`.
 */
import type { ComponentType } from "react";
import type { Graduate, Station } from "@/types";

export type SlotName = "StadiumView" | "TransportFilter" | "MarchVisualizer" | "FamilyShareCard";

export interface JourneySlotProps {
  graduate: Graduate;
  station: Station;
  isNightMode?: boolean;
}

export const SLOT_COMPONENTS: Partial<Record<SlotName, ComponentType<JourneySlotProps>>> = {
  // StadiumView: dynamic(() => import("@/components/stadium/StadiumView"), { ssr: false }),
  // TransportFilter: dynamic(() => import("@/components/maps/TransportFilter")),
  // MarchVisualizer: dynamic(() => import("@/components/stadium/MarchVisualizer"), { ssr: false }),
  // FamilyShareCard: dynamic(() => import("@/components/extras/FamilyShareCard")),
};

export const SLOT_META: Record<SlotName, { title: string; hint: string; folder: string }> = {
  StadiumView: {
    title: "عرض الاستاد التفاعلي",
    hint: "مقعدك وبوابتك على مجسم الاستاد",
    folder: "src/components/stadium/",
  },
  TransportFilter: {
    title: "دليل المواقف والحافلات",
    hint: "أقرب موقف ومحطة حافلة لفئتك",
    folder: "src/components/maps/",
  },
  MarchVisualizer: {
    title: "مسار المسيرة",
    hint: "دور كليتك والطريق إلى المنصة",
    folder: "src/components/stadium/",
  },
  FamilyShareCard: {
    title: "بطاقة مشاركة للعائلة",
    hint: "شارك تفاصيل الحفل مع ضيوفك",
    folder: "src/components/extras/",
  },
};

/** Which slots appear on which station (by station id from stations.json). */
export const STATION_SLOTS: Record<string, SlotName[]> = {
  parking: ["TransportFilter"],
  buses: ["TransportFilter"],
  gate: ["StadiumView"],
  seating: ["StadiumView"],
  certificate: ["MarchVisualizer"],
  after: ["FamilyShareCard"],
};
