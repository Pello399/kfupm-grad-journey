"use client";

import React, { useMemo, useState } from "react";
import {
  Building2,
  Bus,
  Car,
  CheckCircle2,
  Clock,
  DoorOpen,
  MapPin,
  Navigation,
} from "lucide-react";
import type { Graduate, Station } from "@/types";
import stationsData from "@/data/stations.json";

export interface TransportFilterProps {
  graduate: Graduate;
  station: Station;
  isNightMode?: boolean;
}

type OriginType = "dorm" | "off_campus";

interface RouteStep {
  id: string;
  label: string;
  value: string;
  detail: string;
  icon: "origin" | "shuttle" | "gathering" | "gate";
}

export function TransportFilter({
  graduate,
  station,
  isNightMode = false,
}: TransportFilterProps) {
  const [origin, setOrigin] = useState<OriginType>("off_campus");

  const isMale = graduate.gender === "ذكر";

  // Derive all transport, gathering, and gate data from stations.json
  const transportInfo = useMemo(() => {
    const parkingStation = stationsData.stations.find((s) => s.id === "parking");
    const busesStation = stationsData.stations.find((s) => s.id === "buses");
    const gateStation = stationsData.stations.find((s) => s.id === "gate");

    const genderKey = isMale ? "male" : "female";

    const offCampusParking =
      (parkingStation?.[genderKey] as { parking?: string } | null)?.parking ??
      (isMale ? "P71 للطلاب الساكنين خارج الجامعة" : "P1 للطالبات الساكنات خارج الجامعة");

    const parkingCode = isMale ? "P71" : "P1";

    const busPickup =
      (busesStation?.[genderKey] as { pickup?: string } | null)?.pickup ??
      (isMale ? "محطة 303" : "مواقف مدارس الجامعة");

    const stadiumGate =
      graduate.stadium_gate ||
      (gateStation?.[genderKey] as { stadium_gate?: string } | null)?.stadium_gate ||
      "البوابة الشرقية (3)";

    // Derived from gate station per project rules: مبنى 54 (male), مبنى 60 (female)
    const gatheringBuilding = isMale ? "مبنى 54" : "مبنى 60";
    const arrivalTime = "5:00 مساءً";

    if (origin === "dorm") {
      return {
        parkingTitle: "لا يلزم موقف سيارة",
        parkingBadge: "محطة 303",
        parkingDetail: isMale
          ? `الانطلاق مباشرة عبر حافلات السكن الترددية من ${busPickup}`
          : `الانطلاق عبر حافلات السكن الترددية (محطة 303 / ${busPickup})`,
        shuttleTitle: "حافلة السكن الترددية",
        shuttleDetail:
          "خدمة نقل ترددية مجانية مباشرة من سكن الطلاب إلى محيط الاستاد الرياضي قبل الساعة 5:00 مساءً.",
        gatheringBuilding,
        arrivalTime,
        stadiumGate,
        steps: [
          {
            id: "origin",
            label: "نقطة الانطلاق",
            value: "محطة 303 (حافلات السكن)",
            detail: isMale
              ? "توجّه إلى محطة 303 لركوب الحافلة"
              : `توجّهي إلى محطة حافلات السكن (${busPickup})`,
            icon: "origin",
          },
          {
            id: "shuttle",
            label: "النقل الترددي",
            value: "حافلة السكن إلى الاستاد",
            detail: "انطلاق مستمر كل 10 دقائق حتى 5:00 مساءً",
            icon: "shuttle",
          },
          {
            id: "gathering",
            label: "مبنى التجمع",
            value: gatheringBuilding,
            detail: `التجمع والاصطفاف الساعة ${arrivalTime}`,
            icon: "gathering",
          },
          {
            id: "gate",
            label: "بوابة الدخول",
            value: stadiumGate,
            detail: "الدخول مع مجموعتك عند بدء المسيرة",
            icon: "gate",
          },
        ] satisfies RouteStep[],
      };
    }

    return {
      parkingTitle: `موقف ${parkingCode}`,
      parkingBadge: parkingCode,
      parkingDetail: offCampusParking,
      shuttleTitle: isMale
        ? `حافلات موقف ${parkingCode} الترددية`
        : `حافلات موقف ${parkingCode} / ${busPickup}`,
      shuttleDetail: isMale
        ? `أوقف سيارتك في ${parkingCode} ثم استقل الحافلة الترددية المتجهة إلى الاستاد قبل الساعة 5:00 مساءً.`
        : `أوقفي سيارتك في ${parkingCode} ثم استقلي الحافلة الترددية (${busPickup}) إلى الاستاد قبل الساعة 5:00 مساءً.`,
      gatheringBuilding,
      arrivalTime,
      stadiumGate,
      steps: [
        {
          id: "origin",
          label: "الموقف المخصص",
          value: `موقف ${parkingCode}`,
          detail: offCampusParking,
          icon: "origin",
        },
        {
          id: "shuttle",
          label: "الحافلة الترددية",
          value: isMale ? "حافلة P71 الترددية" : `حافلة ${busPickup}`,
          detail: "توصيل مباشر من الموقف إلى محيط الاستاد",
          icon: "shuttle",
        },
        {
          id: "gathering",
          label: "مبنى التجمع",
          value: gatheringBuilding,
          detail: `التجمع والاصطفاف الساعة ${arrivalTime}`,
          icon: "gathering",
        },
        {
          id: "gate",
          label: "بوابة الدخول",
          value: stadiumGate,
          detail: "الدخول إلى أرض الملعب مع المسيرة",
          icon: "gate",
        },
      ] satisfies RouteStep[],
    };
  }, [origin, isMale, graduate.stadium_gate]);

  const cardSurface = isNightMode
    ? "bg-[#1A0F2E] border-[#E5B82E]/25 text-[#F8F7FC]"
    : "bg-white border-[#2E1A47]/15 text-[#1E132E]";

  const mutedText = isNightMode ? "text-[#C9BFE0]" : "text-[#5C4E73]";
  const subSurface = isNightMode
    ? "bg-[#0F081C]/80 border-[#E5B82E]/15"
    : "bg-[#F8F7FC] border-[#2E1A47]/10";

  const renderStepIcon = (icon: RouteStep["icon"]) => {
    switch (icon) {
      case "origin":
        return origin === "dorm" ? (
          <Bus className="h-5 w-5" />
        ) : (
          <Car className="h-5 w-5" />
        );
      case "shuttle":
        return <Navigation className="h-5 w-5" />;
      case "gathering":
        return <Building2 className="h-5 w-5" />;
      case "gate":
        return <DoorOpen className="h-5 w-5" />;
    }
  };

  return (
    <section
      dir="rtl"
      className={`rounded-2xl border p-5 shadow-sm transition-colors ${cardSurface}`}
      aria-label="مسار الوصول والمواقف والحافلات"
    >
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-current/10 pb-4">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E5B82E]/15 px-3 py-1 text-xs font-semibold text-[#E5B82E]">
            <MapPin className="h-3.5 w-3.5" />
            المحطة {station.order}: {station.title}
          </span>
          <h3 className="mt-2 text-lg font-bold">
            مسار الوصول المخصص لـ {graduate.name}
          </h3>
          <p className={`text-sm ${mutedText}`}>
            اختر نقطة انطلاقك لعرض الموقف والحافلة ومبنى التجمع المخصصين لك فقط
          </p>
        </div>

        <div
          className={`flex items-center gap-2 rounded-xl border px-3 py-2 text-xs font-medium ${subSurface}`}
        >
          <Clock className="h-4 w-4 text-[#E5B82E]" />
          <span>التجمع: {transportInfo.arrivalTime}</span>
        </div>
      </div>

      {/* Origin Selector */}
      <div className="mt-4">
        <p className={`mb-2 text-xs font-semibold ${mutedText}`}>
          من أين أنت قادم يوم الحفل؟
        </p>
        <div
          role="radiogroup"
          aria-label="نقطة الانطلاق"
          className="grid grid-cols-1 gap-2.5 sm:grid-cols-2"
        >
          <button
            type="button"
            role="radio"
            aria-checked={origin === "dorm"}
            onClick={() => setOrigin("dorm")}
            className={`flex items-center justify-between rounded-xl border px-4 py-3 text-start transition-all ${
              origin === "dorm"
                ? "border-[#E5B82E] bg-[#2E1A47] text-white shadow-md"
                : `${subSurface} hover:border-[#E5B82E]/50`
            }`}
          >
            <div className="flex items-center gap-3">
              <div
                className={`flex h-9 w-9 items-center justify-center rounded-lg ${
                  origin === "dorm"
                    ? "bg-[#E5B82E] text-[#2E1A47]"
                    : isNightMode
                    ? "bg-[#E5B82E]/15 text-[#E5B82E]"
                    : "bg-[#2E1A47]/10 text-[#2E1A47]"
                }`}
              >
                <Bus className="h-5 w-5" />
              </div>
              <div>
                <div className="text-sm font-bold">سكن الطلاب</div>
                <div
                  className={`text-xs ${
                    origin === "dorm" ? "text-white/80" : mutedText
                  }`}
                >
                  حافلات السكن (محطة 303)
                </div>
              </div>
            </div>
            {origin === "dorm" && (
              <CheckCircle2 className="h-5 w-5 shrink-0 text-[#E5B82E]" />
            )}
          </button>

          <button
            type="button"
            role="radio"
            aria-checked={origin === "off_campus"}
            onClick={() => setOrigin("off_campus")}
            className={`flex items-center justify-between rounded-xl border px-4 py-3 text-start transition-all ${
              origin === "off_campus"
                ? "border-[#E5B82E] bg-[#2E1A47] text-white shadow-md"
                : `${subSurface} hover:border-[#E5B82E]/50`
            }`}
          >
            <div className="flex items-center gap-3">
              <div
                className={`flex h-9 w-9 items-center justify-center rounded-lg ${
                  origin === "off_campus"
                    ? "bg-[#E5B82E] text-[#2E1A47]"
                    : isNightMode
                    ? "bg-[#E5B82E]/15 text-[#E5B82E]"
                    : "bg-[#2E1A47]/10 text-[#2E1A47]"
                }`}
              >
                <Car className="h-5 w-5" />
              </div>
              <div>
                <div className="text-sm font-bold">خارج الجامعة</div>
                <div
                  className={`text-xs ${
                    origin === "off_campus" ? "text-white/80" : mutedText
                  }`}
                >
                  موقف {isMale ? "P71" : "P1"} + حافلة ترددية
                </div>
              </div>
            </div>
            {origin === "off_campus" && (
              <CheckCircle2 className="h-5 w-5 shrink-0 text-[#E5B82E]" />
            )}
          </button>
        </div>
      </div>

      {/* Filtered Summary Cards (ONLY graduate's relevant info) */}
      <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div className={`rounded-xl border p-4 ${subSurface}`}>
          <div className="flex items-center justify-between">
            <span className={`text-xs font-medium ${mutedText}`}>
              {origin === "dorm" ? "محطة الحافلة" : "الموقف المخصص لك"}
            </span>
            <span className="rounded-md bg-[#E5B82E] px-2.5 py-0.5 text-xs font-bold text-[#2E1A47]">
              {transportInfo.parkingBadge}
            </span>
          </div>
          <p className="mt-2 text-base font-bold">
            {transportInfo.parkingTitle}
          </p>
          <p className={`mt-1 text-xs leading-relaxed ${mutedText}`}>
            {transportInfo.parkingDetail}
          </p>
        </div>

        <div className={`rounded-xl border p-4 ${subSurface}`}>
          <div className="flex items-center justify-between">
            <span className={`text-xs font-medium ${mutedText}`}>
              نقطة التجمع وبوابة الاستاد
            </span>
            <span className="rounded-md bg-[#2E1A47] px-2.5 py-0.5 text-xs font-bold text-[#E5B82E]">
              {transportInfo.gatheringBuilding}
            </span>
          </div>
          <p className="mt-2 text-base font-bold">{transportInfo.stadiumGate}</p>
          <p className={`mt-1 text-xs leading-relaxed ${mutedText}`}>
            {transportInfo.shuttleDetail}
          </p>
        </div>
      </div>

      {/* Visual Step-by-Step Route Schematic */}
      <div className={`mt-5 rounded-xl border p-4 ${subSurface}`}>
        <div className="mb-3 flex items-center justify-between">
          <h4 className="text-sm font-bold">
            خريطة المسار إلى {transportInfo.stadiumGate}
          </h4>
          <span className={`text-xs ${mutedText}`}>
            {isMale ? "مسار الخريجين" : "مسار الخريجات"}
          </span>
        </div>

        <ol className="grid grid-cols-1 gap-3 md:grid-cols-4">
          {transportInfo.steps.map((step, index) => (
            <li
              key={step.id}
              className={`relative flex flex-col justify-between rounded-xl border p-3 ${
                isNightMode
                  ? "border-[#E5B82E]/20 bg-[#1A0F2E]"
                  : "border-[#2E1A47]/10 bg-white"
              }`}
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#2E1A47] text-[#E5B82E]">
                    {renderStepIcon(step.icon)}
                  </span>
                  <span className="text-xs font-bold text-[#E5B82E]">
                    {index + 1}
                  </span>
                </div>
                <p className={`mt-2.5 text-[11px] font-medium ${mutedText}`}>
                  {step.label}
                </p>
                <p className="mt-0.5 text-sm font-bold">{step.value}</p>
              </div>
              <p className={`mt-2 text-xs leading-relaxed ${mutedText}`}>
                {step.detail}
              </p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

export default TransportFilter;
