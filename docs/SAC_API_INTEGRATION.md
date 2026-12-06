# SAC Live API Integration & Data Verification Guide

This guide explains how the **Student Affairs Council (SAC)** and **KFUPM IT** can swap the hackathon's static JSON files for live university APIs with **zero changes to UI components**, and includes a one-command script to verify the dataset.

---

## 1. Adapter Contract (`src/lib/data.ts`)

Per [AGENTS.md](../AGENTS.md) and [src/types/index.ts](../src/types/index.ts), all UI components consume typed data strictly through `src/lib/data.ts` and accept `{ graduate: Graduate; station: Station; isNightMode?: boolean }`.

```ts
import type { Graduate, Station, StationsPayload } from "@/types";

export interface CeremonyDataAdapter {
  getStationsPayload(): Promise<StationsPayload>;
  getAllGraduates(): Promise<Graduate[]>;
  getGraduateByStudentId(studentId: string): Promise<Graduate | null>;
  getGatheringPoint(graduate: Graduate, payload: StationsPayload): string;
}
```

### Deriving `gathering_point` (B54 / B60)
`src/data/mock_graduates.json` does **not** store a `gathering_point` field, and the `gate` station in `src/data/stations.json` specifies `stadium_gate` (`البوابة الشرقية (3)`). Keeping derivation in one helper ensures zero hardcoding inside UI components:

```ts
export function getGatheringPoint(
  graduate: Graduate,
  payload: StationsPayload
): string {
  const gateStation = payload.stations.find((s) => s.id === "gate");
  const genderKey = graduate.gender === "ذكر" ? "male" : "female";
  const fromStation = gateStation?.[genderKey]?.gathering_point;

  if (typeof fromStation === "string" && fromStation.trim().length > 0) {
    return fromStation;
  }

  return graduate.gender === "ذكر" ? "مبنى 54" : "مبنى 60";
}
```

---

## 2. Swapping In Live SAC / KFUPM APIs

1. **Configure server environment variables** (never expose internal university tokens in `NEXT_PUBLIC_*` client variables):
   ```env
   KFUPM_SIS_API_URL=https://api.kfupm.edu.sa/sis/v1/batch57/graduates
   SAC_CMS_API_URL=https://api.kfupm.edu.sa/sac/v1/batch57/stations
   KFUPM_API_TOKEN=<bearer-token>
   ```

2. **Replace the JSON imports inside `src/lib/data.ts`** with authenticated `fetch()` calls that return the exact `StationsPayload` and `Graduate[]` shapes defined in [src/types/index.ts](../src/types/index.ts):
   ```ts
   export async function getStationsPayload(): Promise<StationsPayload> {
     const res = await fetch(process.env.SAC_CMS_API_URL!, {
       headers: { Authorization: `Bearer ${process.env.KFUPM_API_TOKEN}` },
       next: { revalidate: 60 },
     });
     if (!res.ok) throw new Error(`Failed to fetch SAC stations: ${res.status}`);
     return res.json();
   }

   export async function getGraduateByStudentId(
     studentId: string
   ): Promise<Graduate | null> {
     const url = `${process.env.KFUPM_SIS_API_URL}?student_id=${encodeURIComponent(studentId)}`;
     const res = await fetch(url, {
       headers: { Authorization: `Bearer ${process.env.KFUPM_API_TOKEN}` },
       cache: "no-store",
     });
     if (res.status === 404) return null;
     if (!res.ok) throw new Error(`Failed to fetch graduate: ${res.status}`);
     return res.json();
   }
   ```

3. **Zero UI Changes Required:** Because `Graduate`, `Station`, and `StationsPayload` remain unchanged, the timeline, personalized pass, 3D `InstancedMesh` stadium map, and 2D SVG mobile fallback continue working seamlessly.

---

## 3. One-Command Data Verification Script

Run this command from the repository root to verify all counts, colleges, gates, exits, march orders, and station phases in `src/data/stations.json` and `src/data/mock_graduates.json`:

```bash
node -e "
const g = require('./src/data/mock_graduates.json');
const s = require('./src/data/stations.json');
const colleges = [...new Set(g.map(x => x.college_code))];
const gates = s.meta.stadium_gates.map(x => x.id + ':' + x.name);
const exits = s.meta.stadium_exits;
const groups = g.reduce((a, x) => ((a[x.march_group] = (a[x.march_group] || 0) + 1), a), {});
const orders = {};
for (const x of g) {
  orders[x.march_group] ||= {};
  orders[x.march_group][x.college_order_in_march] = x.college_code;
}
console.log({
  graduatesCount: g.length,
  collegesCount: colleges.length,
  colleges,
  seatZonesCount: new Set(g.map(x => x.seat_zone)).size,
  gatesCount: gates.length,
  gates,
  exitsCount: exits.length,
  exits,
  stationsCount: s.stations.length,
  marchGroups: groups,
  marchOrderByGroup: orders
});
"
```
