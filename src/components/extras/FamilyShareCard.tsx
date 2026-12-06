"use client";

import React, { useMemo, useState } from "react";
import {
  Calendar,
  Check,
  Copy,
  DoorOpen,
  Download,
  GraduationCap,
  MapPin,
  Share2,
  Users,
} from "lucide-react";
import type { Graduate, Station } from "@/types";
import stationsData from "@/data/stations.json";

export interface FamilyShareCardProps {
  graduate: Graduate;
  station: Station;
  isNightMode?: boolean;
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

export function FamilyShareCard({
  graduate,
  station,
  isNightMode = false,
}: FamilyShareCardProps) {
  const [copied, setCopied] = useState(false);
  const [downloading, setDownloading] = useState(false);

  const familyData = useMemo(() => {
    const gateStation = stationsData.stations.find((s) => s.id === "gate");
    const invitationsStation = stationsData.stations.find(
      (s) => s.id === "invitations"
    );
    const guestGates = (
      gateStation?.guests as
        | { stadium_gates?: Record<string, string>; arrival?: string }
        | undefined
    )?.stadium_gates;

    const familyGate = guestGates?.["الضيوف العوائل"] ?? "البوابة الغربية (1)";
    const guestArrival = "5:00 مساءً";
    const ceremony = stationsData.meta.ceremony;
    const rules = invitationsStation?.rules ?? [];

    return {
      familyGate,
      guestArrival,
      ceremonyDate: graduate.ceremony_date || ceremony.date,
      ceremonyTime: "8:00 مساءً",
      venue: ceremony.venue,
      meetingPoint: graduate.stadium_exit,
      rules,
    };
  }, [graduate.ceremony_date, graduate.stadium_exit]);

  const whatsappText = useMemo(() => {
    return [
      `🎓 *بطاقة العائلة — حفل تخرج الدفعة 57 (KFUPM)*`,
      ``,
      `👤 *اسم الخريج/ة:* ${graduate.name}`,
      `🏛️ *الكلية:* ${graduate.college}`,
      `📜 *الدرجة والتخصص:* ${graduate.degree} — ${graduate.major}`,
      ``,
      `📅 *التاريخ:* ${familyData.ceremonyDate} (بدء الحفل ${familyData.ceremonyTime})`,
      `📍 *الموقع:* ${familyData.venue}`,
      `🚪 *بوابة دخول العوائل:* ${familyData.familyGate} (الاستقبال من ${familyData.guestArrival})`,
      `🤝 *نقطة الالتقاء بعد الحفل:* ${familyData.meetingPoint}`,
      ``,
      `⚠️ *تنبيهات مهمة:*`,
      `• الدخول بالدعوة الإلكترونية فقط (دعوة لكل شخص).`,
      `• يُمنع دخول الأطفال دون سن الثامنة بمن فيهم الرضع.`,
    ].join("\n");
  }, [graduate, familyData]);

  const handleCopyWhatsApp = async () => {
    try {
      await navigator.clipboard.writeText(whatsappText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      const textarea = document.createElement("textarea");
      textarea.value = whatsappText;
      textarea.style.position = "fixed";
      textarea.style.opacity = "0";
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand("copy");
      document.body.removeChild(textarea);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    }
  };

  const handleDownloadPng = async () => {
    setDownloading(true);
    try {
      if (document.fonts?.ready) {
        await document.fonts.ready;
      }

      const width = 1080;
      const height = 1240;
      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;

      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      // Background
      const grad = ctx.createLinearGradient(0, 0, width, height);
      grad.addColorStop(0, "#2E1A47");
      grad.addColorStop(1, "#0F081C");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, width, height);

      // Decorative gold border
      ctx.strokeStyle = "#E5B82E";
      ctx.lineWidth = 4;
      drawRoundedRect(ctx, 36, 36, width - 72, height - 72, 32);
      ctx.stroke();

      // Inner subtle border
      ctx.strokeStyle = "rgba(229, 184, 46, 0.25)";
      ctx.lineWidth = 1.5;
      drawRoundedRect(ctx, 54, 54, width - 108, height - 108, 24);
      ctx.stroke();

      const fontFamily = '"IBM Plex Sans Arabic", "Segoe UI", Tahoma, sans-serif';
      ctx.direction = "rtl";
      ctx.textAlign = "right";

      // Top Badge
      ctx.fillStyle = "#E5B82E";
      drawRoundedRect(ctx, width - 380, 96, 284, 52, 26);
      ctx.fill();

      ctx.fillStyle = "#2E1A47";
      ctx.font = `700 24px ${fontFamily}`;
      ctx.textAlign = "center";
      ctx.fillText("بطاقة العائلة • الدفعة 57", width - 238, 130);

      // University Title
      ctx.textAlign = "right";
      ctx.fillStyle = "rgba(248, 247, 252, 0.78)";
      ctx.font = `600 26px ${fontFamily}`;
      ctx.fillText("جامعة الملك فهد للبترول والمعادن", width - 96, 200);

      // Graduate Name
      ctx.fillStyle = "#FFFFFF";
      ctx.font = `700 54px ${fontFamily}`;
      ctx.fillText(graduate.name, width - 96, 276);

      // College & Degree
      ctx.fillStyle = "#E5B82E";
      ctx.font = `600 30px ${fontFamily}`;
      ctx.fillText(graduate.college, width - 96, 330);

      ctx.fillStyle = "rgba(248, 247, 252, 0.85)";
      ctx.font = `500 26px ${fontFamily}`;
      ctx.fillText(`${graduate.degree} — ${graduate.major}`, width - 96, 376);

      // Divider
      ctx.strokeStyle = "rgba(229, 184, 46, 0.35)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(96, 424);
      ctx.lineTo(width - 96, 424);
      ctx.stroke();

      // Highlight Boxes (Family Gate & Meeting Point)
      const boxY = 464;
      const boxW = 420;
      const boxH = 220;

      // Box 1 (Right in RTL): Family Gate
      ctx.fillStyle = "rgba(255, 255, 255, 0.06)";
      drawRoundedRect(ctx, width - 96 - boxW, boxY, boxW, boxH, 24);
      ctx.fill();
      ctx.strokeStyle = "#E5B82E";
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.fillStyle = "#E5B82E";
      ctx.font = `600 24px ${fontFamily}`;
      ctx.fillText("بوابة دخول العوائل", width - 128, boxY + 56);

      ctx.fillStyle = "#FFFFFF";
      ctx.font = `700 38px ${fontFamily}`;
      ctx.fillText(familyData.familyGate, width - 128, boxY + 122);

      ctx.fillStyle = "rgba(248, 247, 252, 0.75)";
      ctx.font = `500 22px ${fontFamily}`;
      ctx.fillText(
        `يبدأ استقبال الضيوف ${familyData.guestArrival}`,
        width - 128,
        boxY + 174
      );

      // Box 2 (Left in RTL): Meeting Point
      ctx.fillStyle = "rgba(255, 255, 255, 0.06)";
      drawRoundedRect(ctx, 96, boxY, boxW, boxH, 24);
      ctx.fill();
      ctx.strokeStyle = "rgba(229, 184, 46, 0.55)";
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.fillStyle = "#E5B82E";
      ctx.font = `600 24px ${fontFamily}`;
      ctx.fillText("نقطة الالتقاء بعد الحفل", 96 + boxW - 32, boxY + 56);

      ctx.fillStyle = "#FFFFFF";
      ctx.font = `700 38px ${fontFamily}`;
      ctx.fillText(familyData.meetingPoint, 96 + boxW - 32, boxY + 122);

      ctx.fillStyle = "rgba(248, 247, 252, 0.75)";
      ctx.font = `500 22px ${fontFamily}`;
      ctx.fillText("خارج الاستاد بعد نهاية الحفل", 96 + boxW - 32, boxY + 174);

      // Venue & Time Card
      const infoY = 724;
      ctx.fillStyle = "rgba(255, 255, 255, 0.05)";
      drawRoundedRect(ctx, 96, infoY, width - 192, 180, 24);
      ctx.fill();

      ctx.fillStyle = "#E5B82E";
      ctx.font = `700 26px ${fontFamily}`;
      ctx.fillText("موعد ومكان الحفل", width - 128, infoY + 54);

      ctx.fillStyle = "#FFFFFF";
      ctx.font = `600 28px ${fontFamily}`;
      ctx.fillText(
        `${familyData.ceremonyDate} • الساعة ${familyData.ceremonyTime}`,
        width - 128,
        infoY + 104
      );

      ctx.fillStyle = "rgba(248, 247, 252, 0.8)";
      ctx.font = `500 24px ${fontFamily}`;
      ctx.fillText(familyData.venue, width - 128, infoY + 148);

      // Footer Reminders
      const notesY = 948;
      ctx.fillStyle = "rgba(229, 184, 46, 0.12)";
      drawRoundedRect(ctx, 96, notesY, width - 192, 170, 24);
      ctx.fill();

      ctx.fillStyle = "#E5B82E";
      ctx.font = `700 24px ${fontFamily}`;
      ctx.fillText("تعليمات مهمة للضيوف", width - 128, notesY + 50);

      ctx.fillStyle = "#F8F7FC";
      ctx.font = `500 22px ${fontFamily}`;
      ctx.fillText(
        "• الدخول بالدعوة الإلكترونية فقط (دعوة مستقلة لكل شخص).",
        width - 128,
        notesY + 96
      );
      ctx.fillText(
        "• يُمنع دخول الأطفال دون سن الثامنة، بمن فيهم الرضع.",
        width - 128,
        notesY + 138
      );

      // Trigger Download
      const link = document.createElement("a");
      link.download = `بطاقة-العائلة-${graduate.graduate_id}.png`;
      link.href = canvas.toDataURL("image/png");
      link.click();
    } finally {
      setDownloading(false);
    }
  };

  const cardSurface = isNightMode
    ? "bg-[#1A0F2E] border-[#E5B82E]/25 text-[#F8F7FC]"
    : "bg-white border-[#2E1A47]/15 text-[#1E132E]";

  const mutedText = isNightMode ? "text-[#C9BFE0]" : "text-[#5C4E73]";

  return (
    <section
      dir="rtl"
      className={`rounded-2xl border p-5 shadow-sm transition-colors ${cardSurface}`}
      aria-label="بطاقة العائلة"
    >
      {/* Section Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E5B82E]/15 px-3 py-1 text-xs font-semibold text-[#E5B82E]">
            <Share2 className="h-3.5 w-3.5" />
            المحطة {station.order}: {station.title}
          </span>
          <h3 className="mt-2 text-lg font-bold">
            بطاقة العائلة (Family Briefing Card)
          </h3>
          <p className={`text-sm ${mutedText}`}>
            بطاقة جاهزة للمشاركة مع عائلتك توضح بوابة الدخول ونقطة الالتقاء بعد الحفل
          </p>
        </div>
      </div>

      {/* Visual Briefing Card */}
      <div className="relative overflow-hidden rounded-2xl border-2 border-[#E5B82E]/60 bg-gradient-to-br from-[#2E1A47] to-[#0F081C] p-6 text-white shadow-lg">
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#E5B82E]/25 pb-4">
          <div>
            <span className="inline-block rounded-full bg-[#E5B82E] px-3 py-1 text-xs font-bold text-[#2E1A47]">
              بطاقة العائلة • الدفعة 57
            </span>
            <h4 className="mt-3 text-2xl font-bold">{graduate.name}</h4>
            <p className="mt-1 flex items-center gap-1.5 text-sm font-semibold text-[#E5B82E]">
              <GraduationCap className="h-4 w-4 shrink-0" />
              <span>{graduate.college}</span>
            </p>
            <p className="mt-0.5 text-xs text-white/80">
              {graduate.degree} — {graduate.major}
            </p>
          </div>

          <div className="rounded-xl border border-[#E5B82E]/30 bg-white/5 px-3.5 py-2.5 text-xs">
            <div className="flex items-center gap-1.5 font-semibold text-[#E5B82E]">
              <Calendar className="h-3.5 w-3.5" />
              <span>{familyData.ceremonyDate}</span>
            </div>
            <p className="mt-1 text-white/85">
              بدء الحفل: {familyData.ceremonyTime}
            </p>
          </div>
        </div>

        {/* Key Family Logistics */}
        <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="rounded-xl border border-[#E5B82E]/50 bg-white/5 p-4">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#E5B82E]">
              <DoorOpen className="h-4 w-4" />
              <span>بوابة دخول العوائل</span>
            </div>
            <p className="mt-2 text-lg font-bold">{familyData.familyGate}</p>
            <p className="mt-1 text-xs text-white/75">
              يبدأ استقبال الضيوف الساعة {familyData.guestArrival}
            </p>
          </div>

          <div className="rounded-xl border border-[#E5B82E]/35 bg-white/5 p-4">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#E5B82E]">
              <Users className="h-4 w-4" />
              <span>نقطة الالتقاء بعد الحفل</span>
            </div>
            <p className="mt-2 text-lg font-bold">{familyData.meetingPoint}</p>
            <p className="mt-1 text-xs text-white/75">
              خارج الاستاد فور انتهاء مراسم الحفل
            </p>
          </div>
        </div>

        {/* Venue & Guest Rules */}
        <div className="mt-4 rounded-xl bg-white/5 p-3.5 text-xs text-white/85">
          <div className="flex items-center gap-1.5 font-semibold text-[#E5B82E]">
            <MapPin className="h-3.5 w-3.5 shrink-0" />
            <span>{familyData.venue}</span>
          </div>
          {familyData.rules.length > 0 && (
            <ul className="mt-2 space-y-1 text-white/75">
              {familyData.rules.slice(0, 2).map((rule) => (
                <li key={rule}>• {rule}</li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {/* Action Buttons */}
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={handleCopyWhatsApp}
          className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#2E1A47] px-4 py-3 text-sm font-bold text-white transition hover:bg-[#3B235A]"
        >
          {copied ? (
            <>
              <Check className="h-4 w-4 text-[#E5B82E]" />
              <span>تم النسخ للواتساب</span>
            </>
          ) : (
            <>
              <Copy className="h-4 w-4 text-[#E5B82E]" />
              <span>نسخ رسالة واتساب</span>
            </>
          )}
        </button>

        <button
          type="button"
          onClick={handleDownloadPng}
          disabled={downloading}
          className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#E5B82E] px-4 py-3 text-sm font-bold text-[#2E1A47] transition hover:brightness-95 disabled:opacity-60"
        >
          <Download className="h-4 w-4" />
          <span>{downloading ? "جاري تجهيز الصورة..." : "تحميل كصورة PNG"}</span>
        </button>
      </div>
    </section>
  );
}

export default FamilyShareCard;
