"use client";

import React, { useMemo, useState } from "react";
import {
  ArrowLeft,
  Award,
  Flag,
  GraduationCap,
  Sparkles,
  Users,
} from "lucide-react";
import type { CollegeCode, Graduate, Station } from "@/types";
import graduatesData from "@/data/mock_graduates.json";

export interface MarchVisualizerProps {
  graduate: Graduate;
  station: Station;
  isNightMode?: boolean;
}

interface MarchCollegeNode {
  order: number;
  collegeCode: CollegeCode;
  collegeName: string;
}

export function MarchVisualizer({
  graduate,
  station,
  isNightMode = false,
}: MarchVisualizerProps) {
  const lineup = useMemo<MarchCollegeNode[]>(() => {
    const byOrder = new Map<number, MarchCollegeNode>();
    for (const item of graduatesData as Graduate[]) {
      if (item.march_group !== graduate.march_group) continue;
      if (!byOrder.has(item.college_order_in_march)) {
        byOrder.set(item.college_order_in_march, {
          order: item.college_order_in_march,
          collegeCode: item.college_code,
          collegeName: item.college,
        });
      }
    }
    return Array.from(byOrder.values()).sort((a, b) => a.order - b.order);
  }, [graduate.march_group]);

  const [selection, setSelection] = useState<{
    graduateId: string;
    order: number;
  } | null>(null);

  const selectedOrder =
    selection?.graduateId === graduate.graduate_id
      ? selection.order
      : graduate.college_order_in_march;

  const myIndex = lineup.findIndex(
    (node) => node.order === graduate.college_order_in_march
  );
  const beforeCollege = myIndex > 0 ? lineup[myIndex - 1] : null;
  const afterCollege =
    myIndex >= 0 && myIndex < lineup.length - 1 ? lineup[myIndex + 1] : null;

  const selectedNode =
    lineup.find((node) => node.order === selectedOrder) ??
    lineup[myIndex] ??
    null;

  const cardSurface = isNightMode
    ? "bg-[#1A0F2E] border-[#E5B82E]/25 text-[#F8F7FC]"
    : "bg-white border-[#2E1A47]/15 text-[#1E132E]";

  const subSurface = isNightMode
    ? "bg-[#0F081C]/80 border-[#E5B82E]/15"
    : "bg-[#F8F7FC] border-[#2E1A47]/10";

  const mutedText = isNightMode ? "text-[#C9BFE0]" : "text-[#5C4E73]";

  const getRelationLabel = (order: number) => {
    const diff = order - graduate.college_order_in_march;
    if (diff === 0) return "كليتك الحالية في المسيرة";
    if (diff === -1) return "تسير أمامك مباشرة";
    if (diff === 1) return "تسير خلفك مباشرة";
    if (diff < 0) return `تسبقك بـ ${Math.abs(diff)} كليات`;
    return `تليك بـ ${diff} كليات`;
  };

  return (
    <section
      dir="rtl"
      className={`rounded-2xl border p-5 shadow-sm transition-colors ${cardSurface}`}
      aria-label="مخطط اصطفاف المسيرة"
    >
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-current/10 pb-4">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E5B82E]/15 px-3 py-1 text-xs font-semibold text-[#E5B82E]">
            <Award className="h-3.5 w-3.5" />
            المحطة {station.order}: {station.title}
          </span>
          <h3 className="mt-2 text-lg font-bold">
            اصطفاف المسيرة — مجموعة {graduate.march_group}
          </h3>
          <p className={`text-sm ${mutedText}`}>
            ترتيب كليتك ({graduate.college}) رقم{" "}
            <span className="font-bold text-[#E5B82E]">
              {graduate.college_order_in_march}
            </span>{" "}
            من أصل {lineup.length} كليات
          </p>
        </div>

        <div
          className={`flex items-center gap-2 rounded-xl border px-3 py-2 text-xs font-medium ${subSurface}`}
        >
          <Users className="h-4 w-4 text-[#E5B82E]" />
          <span>{graduate.march_group}</span>
        </div>
      </div>

      {/* Quick Context: Before / My College / After */}
      <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-3">
        <div className={`rounded-xl border p-3.5 ${subSurface}`}>
          <p className={`text-xs font-medium ${mutedText}`}>
            أمامك مباشرة في المسيرة
          </p>
          <p className="mt-1.5 text-sm font-bold">
            {beforeCollege ? beforeCollege.collegeName : "حملة الأعلام (مقدمة المسيرة)"}
          </p>
          <p className="mt-1 text-xs font-semibold text-[#E5B82E]">
            {beforeCollege ? `${beforeCollege.collegeCode} • الترتيب ${beforeCollege.order}` : "رأس المسيرة"}
          </p>
        </div>

        <div className="rounded-xl border-2 border-[#E5B82E] bg-[#2E1A47] p-3.5 text-white shadow-md">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#E5B82E]">
              <Sparkles className="h-3.5 w-3.5" />
              موقع كليتك
            </span>
            <span className="rounded-md bg-[#E5B82E] px-2 py-0.5 text-xs font-bold text-[#2E1A47]">
              #{graduate.college_order_in_march}
            </span>
          </div>
          <p className="mt-1.5 text-sm font-bold">{graduate.college}</p>
          <p className="mt-1 text-xs text-white/80">
            {graduate.college_code} • {graduate.degree} — {graduate.major}
          </p>
        </div>

        <div className={`rounded-xl border p-3.5 ${subSurface}`}>
          <p className={`text-xs font-medium ${mutedText}`}>
            خلفك مباشرة في المسيرة
          </p>
          <p className="mt-1.5 text-sm font-bold">
            {afterCollege ? afterCollege.collegeName : "ختام المسيرة نحو المنصة"}
          </p>
          <p className="mt-1 text-xs font-semibold text-[#E5B82E]">
            {afterCollege ? `${afterCollege.collegeCode} • الترتيب ${afterCollege.order}` : "نهاية المجموعة"}
          </p>
        </div>
      </div>

      {/* Horizontal Interactive Parade Lineup */}
      <div className={`mt-5 rounded-xl border p-4 ${subSurface}`}>
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs font-semibold">
            <span>اتجاه السير نحو المنصة</span>
            <ArrowLeft className="h-4 w-4 text-[#E5B82E]" />
            <span className={mutedText}>
              ({station.location || "المنصة، الطرف الغربي من الملعب"})
            </span>
          </div>

          {selectedOrder !== graduate.college_order_in_march && (
            <button
              type="button"
              onClick={() =>
                setSelection({
                  graduateId: graduate.graduate_id,
                  order: graduate.college_order_in_march,
                })
              }
              className="rounded-lg bg-[#2E1A47] px-3 py-1 text-xs font-semibold text-[#E5B82E] transition hover:opacity-90"
            >
              التركيز على كليتي
            </button>
          )}
        </div>

        {/* Scrollable Horizontal Parade Track */}
        <div className="flex items-stretch gap-3 overflow-x-auto pb-2">
          {/* Flag Bearers */}
          <div
            className={`flex min-w-[140px] shrink-0 flex-col justify-between rounded-xl border border-dashed p-3 ${
              isNightMode
                ? "border-[#E5B82E]/40 bg-[#1A0F2E]"
                : "border-[#2E1A47]/30 bg-white"
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#E5B82E]/20 text-[#E5B82E]">
                <Flag className="h-4 w-4" />
              </span>
              <span className={`text-[11px] font-bold ${mutedText}`}>
                المقدمة
              </span>
            </div>
            <div className="mt-3">
              <p className="text-sm font-bold">حملة الأعلام</p>
              <p className={`mt-0.5 text-[11px] ${mutedText}`}>
                طليعة دخول المسيرة
              </p>
            </div>
          </div>

          {/* College Nodes */}
          {lineup.map((node) => {
            const isMine = node.order === graduate.college_order_in_march;
            const isBefore = node.order === graduate.college_order_in_march - 1;
            const isAfter = node.order === graduate.college_order_in_march + 1;
            const isSelected = node.order === selectedOrder;

            return (
              <button
                key={`${node.collegeCode}-${node.order}`}
                type="button"
                onClick={() =>
                  setSelection({
                    graduateId: graduate.graduate_id,
                    order: node.order,
                  })
                }
                className={`flex min-w-[170px] shrink-0 flex-col justify-between rounded-xl border p-3 text-start transition-all ${
                  isMine
                    ? "border-2 border-[#E5B82E] bg-[#2E1A47] text-white shadow-md"
                    : isSelected
                    ? "border-[#E5B82E] bg-[#2E1A47]/90 text-white"
                    : isNightMode
                    ? "border-[#E5B82E]/20 bg-[#1A0F2E] hover:border-[#E5B82E]/60"
                    : "border-[#2E1A47]/15 bg-white hover:border-[#2E1A47]/40"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`flex h-7 w-7 items-center justify-center rounded-lg text-xs font-bold ${
                      isMine
                        ? "bg-[#E5B82E] text-[#2E1A47]"
                        : "bg-[#2E1A47]/10 text-[#E5B82E]"
                    }`}
                  >
                    {node.order}
                  </span>

                  {isMine ? (
                    <span className="rounded-full bg-[#E5B82E] px-2 py-0.5 text-[10px] font-bold text-[#2E1A47]">
                      كليتك
                    </span>
                  ) : isBefore ? (
                    <span className="rounded-full bg-[#E5B82E]/15 px-2 py-0.5 text-[10px] font-semibold text-[#E5B82E]">
                      قبلك مباشرة
                    </span>
                  ) : isAfter ? (
                    <span className="rounded-full bg-[#E5B82E]/15 px-2 py-0.5 text-[10px] font-semibold text-[#E5B82E]">
                      بعدك مباشرة
                    </span>
                  ) : (
                    <span
                      className={`text-[11px] font-semibold ${
                        isSelected ? "text-white/80" : mutedText
                      }`}
                    >
                      {node.collegeCode}
                    </span>
                  )}
                </div>

                <div className="mt-3">
                  <p className="text-sm font-bold leading-snug">
                    {node.collegeName}
                  </p>
                  <p
                    className={`mt-1 text-[11px] ${
                      isMine || isSelected ? "text-white/75" : mutedText
                    }`}
                  >
                    الرمز: {node.collegeCode}
                  </p>
                </div>
              </button>
            );
          })}
        </div>

        {/* Selected College Inspector */}
        {selectedNode && (
          <div
            className={`mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border px-4 py-2.5 text-xs ${
              isNightMode
                ? "border-[#E5B82E]/20 bg-[#1A0F2E]"
                : "border-[#2E1A47]/10 bg-white"
            }`}
          >
            <div className="flex items-center gap-2">
              <GraduationCap className="h-4 w-4 text-[#E5B82E]" />
              <span className="font-bold">{selectedNode.collegeName}</span>
              <span className={mutedText}>({selectedNode.collegeCode})</span>
            </div>
            <span className="font-semibold text-[#E5B82E]">
              {getRelationLabel(selectedNode.order)}
            </span>
          </div>
        )}
      </div>
    </section>
  );
}

export default MarchVisualizer;
