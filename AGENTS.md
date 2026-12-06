# KFUPM Batch 57 — Guided Graduation Journey (Hackathon)

## Rules Every Agent Must Follow
1. **Language & RTL:** Arabic-first (`dir="rtl"`). Use Tailwind logical classes (`ms-`, `me-`, `ps-`, `pe-`, `text-start`, `text-end`)—NEVER `ml-`/`mr-`.
2. **Zero Hardcoding:** Read all stations and graduates from `src/data/stations.json` and `src/data/mock_graduates.json` via `src/lib/data.ts`. Note: `mock_graduates.json` does NOT have `gathering_point`—derive it from `stations.json` (`gate` station: `مبنى 54` male, `مبنى 60` female).
3. **Design Tokens:** Primary `#2E1A47`, Gold `#E5B82E`, Light BG `#F8F7FC`, Ceremony Night BG `#0F081C`. Font: `IBM Plex Sans Arabic`.
4. **3D Rule:** Use Three.js (`@react-three/fiber`) with `InstancedMesh` for seats and always keep a lightweight 2D SVG fallback for mobile performance.
5. **Strict Folder Ownership:** Only edit files inside your assigned folder. Do NOT edit `src/types/index.ts`, `package.json`, or another agent's folder without asking first.
6. **Component Contract:** Export reusable components accepting `{ graduate: Graduate; station: Station }` (and optional `isNightMode?: boolean`).