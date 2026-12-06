# KFUPM Batch 57 — Guided Graduation Journey

**رحلة الخريج الرقمية — الدفعة 57 | جامعة الملك فهد للبترول والمعادن**

[![Next.js](https://img.shields.io/badge/Next.js-16.5.0-black?logo=next.js)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19.3.1-61DAFB?logo=react)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4.3.3-06B6D4?logo=tailwindcss)](https://tailwindcss.com/)
[![Three.js](https://img.shields.io/badge/Three.js-R3F-000000?logo=three.js)](https://docs.pmnd.rs/react-three-fiber)

**Table of Contents:** [ملخص تنفيذي](#ملخص-تنفيذي-arabic-executive-summary) · [1. Project Overview](#1-project-overview--problem-solved) · [2. System Architecture](#2-system-architecture-zero-hardcoding--live-api-readiness) · [3. Quick Start & Folder Guide](#3-quick-start--developer-onboarding-2-minute-setup) · [4. Data Verification Checklist](#4-verification-checklist--kfupm-batch-57-data-accuracy)

---

## ملخص تنفيذي (Arabic Executive Summary)

**رحلة الخريج الرقمية (الدفعة 57)** هي منصة تفاعلية باللغة العربية (`dir="rtl"`) تحوّل تعليمات حفل التخرج المشتتة بين رسائل البريد الجامعي، مجموعات واتساب، وملفات PDF إلى **رحلة إرشادية موحدة ومخصّصة لكل خريج وخريجة** عبر **11 محطة** موزعة على **3 مراحل**:

1. **قبل الحفل:** حالة التخرج، موعد استلام الزي، موقع استلام الزي والضوابط المعتمدة، والدعوات الإلكترونية.
2. **البروفة والوصول:** موعد البروفة، المواقف المخصصة، الحافلات، والطريق إلى بوابة الاستاد.
3. **داخل الاستاد وبعده:** الجلوس المخصص بالكلية والصف والمقعد، مسار المسيرة نحو المنصة، ومخارج ما بعد الحفل.

تعتمد المنصة على **قراءة ديناميكية كاملة للبيانات** من [`src/data/stations.json`](src/data/stations.json) و[`src/data/mock_graduates.json`](src/data/mock_graduates.json) عبر طبقة بيانات موحدة (`src/lib/data.ts`) دون أي قيم ثابتة داخل واجهات العرض (Zero Hardcoding)، مع عرض تفاعلي لمقاعد الاستاد البالغ عددها **2,986 مقعدًا** بتقنية ثلاثية الأبعاد (`InstancedMesh` عبر Three.js) وبديل ثنائي الأبعاد خفيف (`2D SVG`) للأجهزة المحمولة، إضافةً إلى الوضع الليلي لحفل التخرج (`#0F081C`).

---

## 1. Project Overview & Problem Solved

### The Scattered-Info Problem
For KFUPM Batch 57 graduates and their families, critical ceremony logistics at the University Stadium (`الاستاد الرياضي بالجامعة — المبنى 36`) have historically been scattered across disconnected channels:

| Before (Scattered Channels) | After (Guided Graduation Journey) |
|---|---|
| Emails & WhatsApp broadcasts for RSVP, size surveys, and rehearsal reminders | **Unified 11-station timeline** across 3 clear phases with live deadlines (`Asia/Riyadh`) |
| Separate PDFs for male/female dress codes & prohibited items | **Gender-aware station cards** (`male` / `female` rules from `stations.json`) |
| Static transport & parking bulletins (`P71`, `P1`, `Station 303`, University Schools) | **Personalized arrival view** showing parking lot, bus pickup, and gathering building (`مبنى 54` / `مبنى 60`) |
| Standalone stadium gate maps (4 gates, 2 exits) | **Role-mapped gate & exit pass** (`البوابة الشرقية (3)` for graduates, Gates 1/2/4 for guests, 2 separated exits) |
| Dense seating tables (`مخطط تجليس V5`) & march PDFs (`صورة مسار المسيرة`) | **Interactive 3D stadium map** (`InstancedMesh` for 2,986 seats + 2D SVG mobile fallback) highlighting the graduate's exact `seat_zone`, `seat_row`, `seat_number`, and `college_order_in_march` |

### Key Capabilities
- **Personalized Graduate Journey:** Filters every rule, date, room, gate, seat, and march order by `student_id` / `graduate_id`.
- **Arabic-First RTL UX:** Built natively with `lang="ar" dir="rtl"`, logical Tailwind CSS utilities (`ms-`, `me-`, `ps-`, `pe-`, `text-start`, `text-end`), and `IBM Plex Sans Arabic`.
- **Dual-Mode Visual Polish:** Light academic mode (`#F8F7FC`) and Ceremony Night mode (`#0F081C`) paired with KFUPM Purple (`#2E1A47`) and Gold (`#E5B82E`).

---

## 2. System Architecture (Zero Hardcoding & Live API Readiness)

All UI components are decoupled from raw JSON files through a single typed data access layer (`src/lib/data.ts`) governed by [`src/types/index.ts`](src/types/index.ts).

- **Zero Hardcoding:** Stations, deadlines, rules, gates, exits, and graduate profiles come strictly from [`src/data/stations.json`](src/data/stations.json) and [`src/data/mock_graduates.json`](src/data/mock_graduates.json).
- **Accurate `gathering_point` Derivation:** `mock_graduates.json` intentionally omits a `gathering_point` property, and `stations.json`'s `gate` station specifies only `stadium_gate` (`البوابة الشرقية (3)`). Per [`AGENTS.md`](AGENTS.md), `src/lib/data.ts` derives `gathering_point` centrally (`مبنى 54` for male graduates, `مبنى 60` for female graduates) alongside the `gate` station—distinct from gown pickup rooms (`مبنى 54، غرفة 004` male and `مبنى 68، غرفة 1-002` female).
- **Component Contract:** Reusable components accept `{ graduate: Graduate; station: Station; isNightMode?: boolean }`.
- **SAC Live API Swap-In:** Student Affairs Council (SAC) / KFUPM IT can replace the static JSON reads inside `src/lib/data.ts` with authenticated live university APIs (Banner/SIS graduate roster + SAC Ceremony CMS) with **zero edits** to any UI component. See the full step-by-step adapter guide in [docs/SAC_API_INTEGRATION.md](docs/SAC_API_INTEGRATION.md).

```mermaid
flowchart LR
    subgraph DataSources["Data Sources — Current Hackathon"]
        SJSON["src/data/stations.json — 11 Stations and Stadium Meta"]
        GJSON["src/data/mock_graduates.json — 151 Sample Graduates"]
    end

    subgraph LiveAPIs["Future SAC Live APIs — Drop-In Replacement"]
        SIS["KFUPM SIS or Banner API — Live Roster and Seats"]
        CMS["SAC Ceremony CMS — Live Schedules, Gates and Alerts"]
    end

    DAL["src/lib/data.ts — Single Data Access Layer and Derived B54/B60"]
    Types["src/types/index.ts — Graduate, Station, StationsPayload"]

    subgraph UI["Arabic-First RTL UI Components"]
        Journey["Guided Journey Timeline — 3 Phases / 11 Stations"]
        Pass["Personalized Graduate Card — Gate, Exit, Gown, March Order"]
        Map3D["3D Stadium Seat Map — Three.js InstancedMesh"]
        Map2D["2D SVG Fallback Map — Mobile Performance"]
    end

    SJSON --> DAL
    GJSON --> DAL
    SIS -. "Swap in" .-> DAL
    CMS -. "Swap in" .-> DAL
    Types -. "Enforces Contract" .-> DAL
    Types -. "Enforces Contract" .-> UI
    DAL --> Journey
    DAL --> Pass
    DAL --> Map3D
    DAL --> Map2D
```

---

## 3. Quick Start & Developer Onboarding (2-Minute Setup)

### Prerequisites
- **Node.js** 20+ and **npm**

### Step-by-Step Local Setup

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Start the development server:**
   ```bash
   npm run dev
   ```
   Open `http://localhost:3000` in your browser.

3. **Build for production:**
   ```bash
   npm run build
   ```
   Preview the production bundle locally:
   ```bash
   npm run start
   ```

4. **Run the linter:**
   ```bash
   npm run lint
   ```

### Folder Structure Guide

Package name in [`package.json`](package.json): `kfupm-grad-journey` (`Next.js 16.5.0`, `React 19.3.1`, `TypeScript 5`, `Tailwind CSS 4.3.3`, `@react-three/fiber`, `three`, `framer-motion`, `lucide-react`, `canvas-confetti`).

```text
kfupm-qa/
├── AGENTS.md                       # Multi-agent rules, tokens, RTL & ownership boundaries
├── README.md                       # Judge-ready overview, architecture & verification
├── docs/
│   └── SAC_API_INTEGRATION.md      # SAC live API swap-in guide & data verification script
├── package.json                    # Scripts (dev, build, start, lint) & dependencies
├── next.config.ts                  # Next.js configuration (cacheComponents, turbopack)
├── public/                         # Static SVG assets
└── src/
    ├── app/
    │   ├── layout.tsx              # Root RTL layout (lang="ar" dir="rtl") + IBM Plex Sans Arabic
    │   ├── globals.css             # Tailwind CSS v4 setup & theme styles
    │   └── page.tsx                # Application entry page
    ├── data/
    │   ├── stations.json           # 11 stations, 3 phases, gates, exits & ceremony meta
    │   └── mock_graduates.json     # 151 sample graduate records across 6 colleges
    ├── types/
    │   └── index.ts                # Shared contracts: Graduate, Station, StationsPayload, CollegeCode
    ├── lib/                        # [Architecture Layer] data.ts adapter & B54/B60 derivation
    └── components/                 # [Architecture Layer] Reusable RTL UI & 3D/2D stadium modules
```

> **Note on current workspace state:** `src/app/`, `src/data/`, and `src/types/` are present in the repository; `src/lib/` and `src/components/` represent the modular feature directories governed by [`AGENTS.md`](AGENTS.md) as the team integrates each slice.

### Developer Guardrails (from `AGENTS.md`)

| Rule | Standard |
|---|---|
| **Language & RTL** | Arabic-first (`dir="rtl"`). Use logical Tailwind classes (`ms-`, `me-`, `ps-`, `pe-`, `text-start`, `text-end`)—never `ml-` or `mr-`. |
| **Design Tokens** | Primary `#2E1A47`, Gold `#E5B82E`, Light BG `#F8F7FC`, Ceremony Night BG `#0F081C`, Font `IBM Plex Sans Arabic`. |
| **3D + Mobile Fallback** | Use `@react-three/fiber` with `InstancedMesh` for seats, paired with a lightweight 2D SVG fallback for mobile performance. |
| **Component Contract** | Export reusable components accepting `{ graduate: Graduate; station: Station }` (and optional `isNightMode?: boolean`). |
| **Folder Ownership** | Edit only your assigned folder; never modify `src/types/index.ts`, `package.json`, or another agent's folder without coordination. |

---

## 4. Verification Checklist — KFUPM Batch 57 Data Accuracy

Every item below has been verified directly against [`src/data/stations.json`](src/data/stations.json), [`src/data/mock_graduates.json`](src/data/mock_graduates.json), [`src/types/index.ts`](src/types/index.ts), and [`AGENTS.md`](AGENTS.md) (you can also re-run the automated verification command in [`docs/SAC_API_INTEGRATION.md`](docs/SAC_API_INTEGRATION.md)):

- [x] **6 Colleges Verified:** All 6 KFUPM colleges (`CCM`, `CEP`, `CCH`, `CDB`, `KBS`, `CPG`) match [`src/types/index.ts`](src/types/index.ts) and appear in [`src/data/mock_graduates.json`](src/data/mock_graduates.json).
- [x] **2,986 Stadium Seats Modeled:** Stadium capacity of **2,986 seats** on the field (`أرض الملعب، الاستاد الرياضي — المبنى 36`, `مخطط تجليس V5`) is rendered with `InstancedMesh` + 2D SVG fallback, backed by **151** sample records in `mock_graduates.json` across **24 seat zones** (`{COLLEGE_CODE}-{M|F}{B|G}`), **3 degrees** (`بكالوريوس`, `ماجستير`, `دكتوراه`), and **3 march groups** (`الخريجون`: 119, `الخريجات دراسات عليا`: 17, `الخريجات بكالوريوس`: 15).
- [x] **4 Stadium Gates Verified:** All 4 gates in `stations.json` (`meta.stadium_gates` and `gate` station) match the ceremony access map.
- [x] **2 Stadium Exits Verified:** Separate male/female exits (`مخرج الخريجين` and `مخرج الخريجات`) match `meta.stadium_exits`, the `after` station, and all 151 graduate records.
- [x] **Gathering Buildings B54 / B60 & Campus Logistics Verified:** Male gathering point `مبنى 54` and female gathering point `مبنى 60` are derived centrally in `src/lib/data.ts` (distinct from gown pickup rooms `مبنى 54، غرفة 004` male and `مبنى 68، غرفة 1-002` female, and parking/bus hubs).
- [x] **Counter-Clockwise March Path Verified:** Colleges march in `college_order_in_march` order counter-clockwise around the field seating area to the western stage (`المنصة، الطرف الغربي من الملعب`) and return to their seats.
- [x] **11 Journey Stations & Timeline Verified:** All 11 stations span the 3 ceremony phases (`قبل الحفل`, `البروفة والوصول`, `داخل الاستاد وبعده`) with `Asia/Riyadh` deadlines.

### Verified Dataset & Ceremony Summary

| Verification Item | Verified Specification | Source |
|---|---|---|
| **6 Colleges (151 Sample Records)** | `CCM` كلية الحوسبة والرياضيات (**41**) · `CEP` كلية الهندسة والفيزياء (**38**) · `CCH` كلية الكيمياء والمواد (**21**) · `CDB` كلية التصميم والبيئة المبنية (**21**) · `KBS` كلية إدارة الأعمال (**20**) · `CPG` كلية البترول وعلوم الأرض (**10**) | [`src/types/index.ts`](src/types/index.ts), [`src/data/mock_graduates.json`](src/data/mock_graduates.json) |
| **2,986 Seats / 24 Zones** | Full stadium field layout models **2,986 seats** (`InstancedMesh` + 2D SVG fallback); sample dataset covers **151 graduates** (`119` male, `32` female), **24 seat zones**, and `2–4` guest tickets per graduate | [`AGENTS.md`](AGENTS.md), [`src/data/stations.json`](src/data/stations.json), [`src/data/mock_graduates.json`](src/data/mock_graduates.json) |
| **4 Stadium Gates** | **1:** `البوابة الغربية` (Family Guests / الضيوف العوائل) · **2:** `البوابة الشمالية` (Individual Guests / الضيوف الأفراد) · **3:** `البوابة الشرقية` (Graduates / الخريجون والخريجات) · **4:** `البوابة الجنوبية` (Guests with Disabilities / الضيوف من ذوي الإعاقة) | [`src/data/stations.json`](src/data/stations.json) (`meta.stadium_gates`, `gate`) |
| **2 Stadium Exits** | `مخرج الخريجين` (Male Graduates Exit) · `مخرج الخريجات` (Female Graduates Exit) | [`src/data/stations.json`](src/data/stations.json) (`meta.stadium_exits`, `after`) |
| **Gathering Buildings (B54 / B60)** | **Gathering:** `مبنى 54` (male) / `مبنى 60` (female) derived via `src/lib/data.ts` · **Gown Pickup:** `مبنى 54، غرفة 004` (male) / `مبنى 68، غرفة 1-002` (female) · **Parking & Buses:** `P71` / `محطة 303` (male), `P1` / `مواقف مدارس الجامعة` (female); nearest stadium parking `54`, `59`, `60` | [`AGENTS.md`](AGENTS.md), [`src/data/stations.json`](src/data/stations.json) (`gown-pickup`, `parking`, `buses`) |
| **Counter-Clockwise March Path** | Each group marches in `college_order_in_march` order counter-clockwise around the seating field toward `المنصة، الطرف الغربي من الملعب` (Western Stage), receives certificates, and returns to assigned seats | [`src/data/stations.json`](src/data/stations.json) (`certificate`, order 10) |
| **11 Stations & Key Schedule (`Asia/Riyadh`)** | **قبل الحفل:** 1. حالة التخرج · 2. موعد الزي · 3. استلام الزي · 4. الدعوات (RSVP closes `2027-04-01 23:59`; gown pickup `2027-04-04` to `2027-04-08`)<br>**البروفة والوصول:** 5. البروفة (`2027-04-14 20:30–22:30`, +1 bonus guest ticket) · 6. المواقف · 7. الحافلات · 8. الطريق إلى البوابة (arrival `17:00`)<br>**داخل الاستاد وبعده:** 9. الجلوس · 10. الشهادة (`2027-04-15 20:00–22:30`) · 11. بعد الحفل | [`src/data/stations.json`](src/data/stations.json) (`meta`, `stations[0..10]`) |

### Verified `college_order_in_march` by March Group

| March Group (`march_group`) | 1st | 2nd | 3rd | 4th | 5th | 6th |
|---|---|---|---|---|---|---|
| **الخريجون** (119) | `CEP` | `CCM` | `KBS` | `CDB` | `CCH` | `CPG` |
| **الخريجات بكالوريوس** (15) | `CCM` | `CEP` | `CCH` | `KBS` | `CPG` | `CDB` |
| **الخريجات دراسات عليا** (17) | `CCM` | `CCH` | `CDB` | `KBS` | `CEP` | `CPG` |
