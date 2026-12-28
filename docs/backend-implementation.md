# Backend Implementation Plan — Kennely Quest Expert System

> **Status:** Planning
> **Stack:** Express (`apps/backend`, port `5000`) + Bun + `@kennely-quest/shared` + SQLite (`bun:sqlite`)
> **Goal:** Move the **3-Level Forward Chaining + MYCIN Certainty Factor** inference engine, consultation persistence, explanation audit trace, and analytics to the backend so the system follows textbook Expert System architecture and earns top academic marks.

---

## 1. Why Moving Processing to the Backend Boosts This to A+

In classic **Expert System (_Sistem Pakar_)** architecture, the **User Interface** is strictly separated from the **Inference Engine**, **Knowledge Base**, **Working Memory**, and **Explanation Facility**:

| Component                                   | Current (Client-Only Prototype)              | With Backend (`apps/backend`)                                                        |
| ------------------------------------------- | -------------------------------------------- | ------------------------------------------------------------------------------------ |
| **Knowledge Base (`60` rules, `45` facts)** | Bundled inside browser JS                    | Served & governed centrally by the Express server                                    |
| **Inference Engine (3-Level MYCIN CF)**     | Runs in browser memory                       | Runs server-side via `POST /api/quest/evaluate` with Zod validation                  |
| **Consultation History**                    | Lost on page refresh (`location.state` only) | Persisted in SQLite (`consultations` table) with shareable `/result/:sessionId` URLs |
| **Explanation Facility (Auditability)**     | Summary L1/L2 descriptions                   | Exact step-by-step MYCIN math trace (`min(conds) × cf`) saved per session            |
| **Analytics & Lecturer Demo Proof**         | None                                         | Live stats (`GET /api/analytics/summary`) + rule inspection (`GET /api/kb/rules`)    |

> **Why this is easy in this monorepo:** `packages/shared/src/evaluator.ts` is already pure TypeScript with zero DOM/React dependencies, `apps/frontend/vite.config.ts` already proxies `/api` → `http://localhost:5000`, and `InferencePage.tsx` already uses `Promise.all([animationDone, evaluateAsync])` ready for a real `fetch('/api/quest/evaluate')` call.

---

## 2. System Architecture

```mermaid
flowchart LR
    UI["Frontend SPA (:3000)\nQuestPage -> InferencePage -> ResultPage"] -->|"GET /api/quest/kb\nPOST /api/quest/evaluate\nGET /api/consultations/:id"| Proxy["Vite Proxy / HTTP"]
    Proxy --> Routes["Express Routes (:5000)\nquest · consultations · analytics"]
    Routes --> Controllers["Controllers (catchAsync)\nZod Validation + ApiError"]
    Controllers --> Services["Services Layer\nMYCIN Engine (@kennely-quest/shared)"]
    Services --> DB["SQLite (bun:sqlite)\nconsultations · rule_traces"]
```

---

## 3. What Gets Processed on the Backend

### Process 1 — Knowledge Base Delivery (`GET /api/quest/kb`)

- **What it does:** Serves the 10 stages (`STAGE-01..STAGE-10`), 45 base facts (`F01..F45`), MYCIN certainty options (`0 / 0.4 / 0.7 / 1.0`), and metadata (`version`, `inferenceMethod`, totals) from the server.
- **Why it matters:** Keeps the frontend thin and ensures the server is the single source of truth for questions and rules.

### Process 2 — Server-Side Inference & Validation (`POST /api/quest/evaluate`)

- **What it does:**
  1. Validates `{ facts: Record<F01..F45, 0..1> }` using `QuestEvaluationRequestSchema` (rejects malformed payloads or out-of-range CF values with HTTP `400` via `ApiError.badRequest`).
  2. Executes `evaluateCareerQuest(facts)` from `@kennely-quest/shared`:
     - Pass 1: 24 Level-1 rules (`F` → `IF01..IF24`)
     - Pass 2: 16 Level-2 rules (`IF/F` → `SF01..SF16`)
     - Pass 3: 20 Level-3 career goals (`SF/IF/F` → `R-01..R-20`)
     - Soft-match partial-evidence fallback if strict `AND` fires 0 goals
     - 6-axis domain radar aggregation & runner-up ranking
  3. Measures real server execution time (`processedInMs`).
  4. Saves the consultation record (`sessionId`, `facts`, `result`, `usedFallback`, `createdAt`) into SQLite.
  5. Returns `{ sessionId, result, processedInMs }` so the frontend navigates to `/result/:sessionId`.

### Process 3 — Persistent Consultation History & Shareable Results (`GET /api/consultations`, `GET /api/consultations/:id`)

- **What it does:**
  - `GET /api/consultations/:id` retrieves a saved evaluation by UUID so refreshing `/result/:sessionId` or sharing the link with a lecturer/friend works reliably without losing state.
  - `GET /api/consultations?limit=20` returns recent consultations (summary: `sessionId`, matched career, CF %, `usedFallback`, `createdAt`) for demo verification and testing.
  - `DELETE /api/consultations/:id` (optional) cleans up test records.

### Process 4 — Step-by-Step MYCIN Calculation Audit Trace (`GET /api/consultations/:id/trace`)

- **What it does:** Returns the exact mathematical derivation for a consultation:
  - Asserted base facts (`F03 = 1.0`, `F15 = 1.0`, ...)
  - Every fired Level-1 rule with formula inputs (`L1-07: min(1.0, 1.0) × 0.90 = 0.90 → IF07`)
  - Every fired Level-2 rule (`L2-06: min(0.90, 0.84, 1.0) × 0.93 = 0.7812 → SF06`)
  - All ranked Level-3 goals (`R-06: min(0.7812, 1.0) × 0.95 = 0.7421 → 74%`)
- **Why lecturers love this:** During _sidang_ / demo, you can prove live that every percentage comes from genuine MYCIN forward chaining rather than mock/random numbers.

### Process 5 — Expert System Analytics (`GET /api/analytics/summary`)

- **What it does:** Aggregates real data from saved consultations:
  - `totalConsultations`
  - `strictMatchRate` vs. `fallbackMatchRate`
  - `averageConfidence`
  - `careerDistribution` (count per career `R-01..R-20`)
  - `mostCommonBaseFacts` (top asserted `F01..F45`)
- **Why it matters:** Great for showing real system usage and testing accuracy metrics in your final report and presentation.

### Process 6 — Knowledge Base Rule Inspection (Optional A+ Bonus: `GET /api/kb/rules`)

- **What it does:** Exposes all 60 rules grouped by level (`rulesLevel1`, `rulesLevel2`, `rulesLevel3`) and optionally allows an admin/expert to adjust a rule's `cf` weight (`PATCH /api/kb/rules/:id`) persisted in SQLite overrides — demonstrating **Knowledge Acquisition / Maintenance**, a classic Expert System textbook requirement.

---

## 4. REST API Contract

All endpoints follow the existing `ApiResponse<T>` envelope from `@kennely-quest/shared` and existing `ApiError` error middleware in `apps/backend/src/app.ts`.

| Method | Endpoint                       | Purpose                                                  | Success Status |
| ------ | ------------------------------ | -------------------------------------------------------- | -------------- |
| `GET`  | `/health`                      | Service health & uptime (existing)                       | `200`          |
| `GET`  | `/api/quest/kb`                | Fetch 10 stages, 45 base facts & KB metadata             | `200`          |
| `POST` | `/api/quest/evaluate`          | Run 3-level MYCIN inference, save session, return result | `201`          |
| `GET`  | `/api/consultations`           | List recent consultation summaries                       | `200`          |
| `GET`  | `/api/consultations/:id`       | Fetch full saved consultation result by `sessionId`      | `200` / `404`  |
| `GET`  | `/api/consultations/:id/trace` | Fetch detailed step-by-step MYCIN math audit trace       | `200` / `404`  |
| `GET`  | `/api/analytics/summary`       | Aggregate career distribution & match metrics            | `200`          |
| `GET`  | `/api/kb/rules`                | Inspect all 60 rules (`L1`, `L2`, `L3`)                  | `200`          |

### Example: `POST /api/quest/evaluate`

**Request:**

```json
{
  "facts": {
    "F03": 1,
    "F15": 1,
    "F27": 1,
    "F36": 0.7,
    "F44": 1
  },
  "locale": "id"
}
```

**Response (`201 Created`):**

```json
{
  "success": true,
  "data": {
    "sessionId": "c8f2b9e4-3a12-4d91-9b1e-7a5c1f8209d4",
    "processedInMs": 2.4,
    "createdAt": "2026-12-26T14:30:00.000Z",
    "result": {
      "careerId": "R-06",
      "spriteId": "dev",
      "formNumber": 6,
      "totalForms": 20,
      "careerTitle": "Rekayasawan Perangkat Lunak",
      "careerEn": "Software Engineer / System Architect",
      "domain": "Teknologi Informasi",
      "characterArchetype": "THE CODE ALCHEMIST",
      "confidence": 52,
      "rawCf": 0.5195,
      "usedFallback": false,
      "stats": { "...": 0 },
      "trace": { "...": [] },
      "runnerUps": ["..."]
    }
  }
}
```

---

## 5. Database Design (`bun:sqlite`)

Using **`bun:sqlite`** (built directly into Bun — zero Docker containers or external DB servers that could break during a live presentation) stores data in a local SQLite file at `apps/backend/data/kennely.db` (gitignored).

```sql
CREATE TABLE IF NOT EXISTS consultations (
  id TEXT PRIMARY KEY,              -- UUID sessionId
  locale TEXT NOT NULL DEFAULT 'id',
  career_id TEXT NOT NULL,          -- e.g. 'R-06'
  confidence INTEGER NOT NULL,      -- 0..100
  raw_cf REAL NOT NULL,             -- 0..1
  used_fallback INTEGER NOT NULL,   -- 0 or 1
  active_facts_count INTEGER NOT NULL,
  facts_json TEXT NOT NULL,         -- JSON UserFactValues
  result_json TEXT NOT NULL,        -- JSON QuestEvaluationResult
  processed_in_ms REAL NOT NULL,
  created_at TEXT NOT NULL          -- ISO-8601 UTC
);

CREATE INDEX IF NOT EXISTS idx_consultations_created_at
  ON consultations(created_at DESC);

CREATE INDEX IF NOT EXISTS idx_consultations_career_id
  ON consultations(career_id);
```

_(If your lecturer specifically requires PostgreSQL/MySQL, only `models/consultation.model.ts` changes — routes, controllers, and services remain untouched.)_

---

## 6. Proposed Backend & Frontend File Structure

Matches the existing layered architecture in `apps/backend/src/`:

### Backend (`apps/backend/src/`)

- `db/sqlite.ts` **[NEW]** — Opens `apps/backend/data/kennely.db`, runs `CREATE TABLE IF NOT EXISTS` migrations on startup.
- `models/consultation.model.ts` **[NEW]** — SQL queries (`create`, `findById`, `findRecent`, `getAnalyticsSummary`).
- `services/quest.service.ts` **[NEW]** — Validates input with `QuestEvaluationRequestSchema`, runs `evaluateCareerQuest` from `@kennely-quest/shared`, builds detailed step-by-step MYCIN trace, and saves via `ConsultationModel`.
- `controllers/quest.controller.ts` **[NEW]** — `catchAsync` handlers for `getKnowledgeBase`, `evaluateQuest`, `getConsultations`, `getConsultationById`, `getConsultationTrace`, `getAnalyticsSummary`, and `getRules`.
- `routes/quest.routes.ts` **[NEW]** — Mounts `/api/quest/*`, `/api/consultations/*`, `/api/analytics/*`, and `/api/kb/*`.
- `app.ts` **[MODIFY]** — Registers the new routers alongside `/health` and `/api/users`.

### Frontend Wiring (`apps/frontend/src/`)

- `lib/api.ts` **[NEW]** — Typed fetch helpers (`evaluateQuestApi`, `getConsultationApi`, `getAnalyticsApi`) targeting `/api/...` (proxied to `:5000` by Vite).
- `pages/InferencePage.tsx` **[MODIFY]** — Replace `Promise.resolve(evaluatedResult)` with `evaluateQuestApi(facts)` inside `Promise.all([animationDone, evaluateAsync])`, then navigate to `/result/${sessionId}` with `{ state: { result, sessionId }, replace: true }` (with clean offline/error fallback).
- `pages/ResultPage.tsx` **[MODIFY]** — Support `/result/:sessionId` (fetches saved result via `GET /api/consultations/:id` on page reload) + add an optional collapsible **"MYCIN Calculation Trace"** panel for live lecturer verification.
- `App.tsx` **[MODIFY]** — Add `<Route path="/result/:sessionId" element={<ResultPage />} />`.
- `i18n/locales/{en,id}.json` **[MODIFY]** — Update `inference.footerNote` from `"Processed locally in browser"` to `"Evaluated by Kennely Inference Server"` and add trace/error strings.

---

## 7. Phased Rollout Roadmap

| Phase                     | Deliverables                                                                                                    | Academic Value                                                 |
| ------------------------- | --------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------- |
| **Phase A (Core API)**    | `GET /api/quest/kb`, `POST /api/quest/evaluate`, Zod validation, `InferencePage` real HTTP call                 | Real client-server Expert System separation                    |
| **Phase B (Persistence)** | `bun:sqlite` `consultations` table, `GET /api/consultations/:id`, `/result/:sessionId` reloadable URLs          | Real database persistence & session history                    |
| **Phase C (A+ Polish)**   | Collapsible **MYCIN Calculation Trace** panel on Result page, `GET /api/analytics/summary`, `GET /api/kb/rules` | Full auditability, transparency, & analytics proof for defense |

---

## 8. Verification Plan

1. **Automated API & Engine Tests:**
   - Start backend and verify `GET /api/quest/kb` returns `10` stages & `45` facts.
   - `POST /api/quest/evaluate` with `R-06` facts returns `201`, valid `sessionId`, `careerId: "R-06"`, `confidence: 74`, and persists to SQLite.
   - `POST /api/quest/evaluate` with invalid CF (`1.5` or `"bad"`) returns `400` structured `ApiError`.
   - `GET /api/consultations/:sessionId` returns the identical saved evaluation after server restart.
   - `GET /api/analytics/summary` reflects incremented consultation count & career distribution.
2. **Typecheck & Build:**
   - `bun run typecheck` (all 3 workspaces: `shared`, `backend`, `frontend`)
   - `bun run build`
3. **Manual End-to-End Flow:**
   - Complete Stages 1–10 on `http://localhost:3000/quest` → watch Network tab send `POST /api/quest/evaluate` during `/inference` → land on `/result/<sessionId>` → **refresh the browser** and confirm the saved result reloads cleanly from SQLite.
