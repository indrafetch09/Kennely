# Kennely Quest — Question Flow & Dynamic Result Plan

> **Status:** Planning (Expert-system rules not yet authored)
> **Scope:** Build the Question Flow with a progress bar (`02`), define the shared evaluation contract, and build the Dynamic Result Screen (`04`) decoupled behind a pluggable evaluator so the real rules can be plugged in later without rewriting UI code.

---

## 1. Current Context & Correction

- **Existing implementation:**
  - `HomePage` (`/`) with Kennely sprite, `Press Start 2P` + `Departure Mono` typography, `Start the Quest` button, and `EN`/`ID` toggle (`i18next` + `react-i18next`).
  - Starter `QuestPage` (`/quest`) placeholder.
  - Palette tokens already defined in `apps/frontend/src/index.css` (`--color-sprite-bg`, `--color-gold`, `--color-gold-radar`, `--color-sage-surface`, `--color-sage-text`, `--color-alert`, `--color-ink`).
- **Correction to original assumption:**
  - The **expert-system rules do not exist yet**.
  - Instead of hardcoding final rules prematurely, we separate **UI + contracts** from **rule authoring**:
    1. Define stable TypeScript/Zod contracts (`QuestQuestion`, `QuestEvaluationResult`, `CareerFormId`) in `@kennely-quest/shared`.
    2. Use a **temporary mock/stub evaluator** (plus URL/dev preview support like `/result?form=dev`) so the Question Flow and Dynamic Result Screen can be built and tested right away.
    3. Drop in the real rules engine later (in `@kennely-quest/shared` or `apps/backend`) with zero UI changes.

---

## 2. Prototype Screen Scope

| Prototype Screen                | Status / Scope      | Notes                                                                                                                                             |
| ------------------------------- | ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| `01 - Start Screen`             | **Done**            | Implemented in `apps/frontend/src/pages/HomePage.tsx`.                                                                                            |
| `02 - Question Flow`            | **Done**            | Implemented in `QuestPage.tsx` + `QuestProgressBar.tsx` (`Q 01 / 12`, progress bar, Back, `A–E` options).                                         |
| `03 - Expert Inference`         | **Done**            | Implemented in `InferencePage.tsx` (`/inference`, live `%`, sequential `[OK]` / `[..]` logs, animated gold progress bar, Ken GIF slot, `?preview=1`). |
| `04 / 04B–04E - Dynamic Result` | **Done**            | Implemented in `ResultPage.tsx` + `RadarChart.tsx` + `careers.ts` (`DEV`..`SAGE`, SVG radar, confidence %, reasoning, runner-ups, `?form=` mode). |
| `05 - PNG Export`               | **Deferred**        | Future enhancement after result screen & rules are finalized.                                                                                     |

---

## 3. Architecture & Data Flow

```mermaid
flowchart LR
    Home["/ (HomePage)"] -->|"Start the Quest"| Quest["/quest (QuestPage + QuestProgressBar)"]
    Quest -->|"Back on Q1"| Home
    Quest -->|"Answers"| Inference["/inference (InferencePage · Loading & Logs)"]
    Inference -->|"evaluateQuest"| Evaluator["QuestEvaluator Interface (Mock now -> Real Rules later)"]
    Evaluator -->|"QuestEvaluationResult"| Result["/result (Dynamic ResultPage)"]
    Result -->|"Retake"| Quest
```

### Pluggable Evaluator Contract (`packages/shared`)

By defining a single contract, the frontend only depends on the _shape_ of the input and output—not on how rules are calculated:

```ts
export type CareerFormId =
  'dev' | 'lab' | 'sleuth' | 'artist' | 'chef' | 'sage';

export type StatAxis =
  'axis1' | 'axis2' | 'axis3' | 'axis4' | 'axis5' | 'axis6'; // Replace with final 6 radar labels when rules are designed

export type StatsProfile = Record<StatAxis, number>; // 0..100

export interface QuestOption {
  id: 'A' | 'B' | 'C' | 'D' | 'E';
  labelKey: string;
}

export interface QuestQuestion {
  id: string;
  categoryKey: string;
  promptKey: string;
  options: QuestOption[];
}

export interface QuestEvaluationResult {
  careerId: CareerFormId;
  formNumber: number; // e.g. 1..6
  totalForms: number;
  confidence: number; // 0..100
  stats: StatsProfile;
  reasoningKeys: string[]; // i18n keys or text explaining why this form matched
  runnerUps: Array<{
    careerId: CareerFormId;
    confidence: number;
  }>;
}
```

---

## 4. Proposed File Changes

### A. Shared Types & Stub Evaluator (`packages/shared`)

- **`packages/shared/src/quest.ts` [NEW]:** Zod schemas and TypeScript interfaces (`CareerFormId`, `QuestQuestion`, `QuestEvaluationRequest`, `QuestEvaluationResult`).
- **`packages/shared/src/evaluator.ts` [NEW]:** Temporary stub `evaluateQuestStub(answers)` that deterministically maps sample answers to any of the career forms so every dynamic result layout can be verified before real rules are written.
- **`packages/shared/src/index.ts` [MODIFY]:** Export quest schemas, types, and evaluator interface.

### B. Question Flow & Progress Bar (`apps/frontend`)

- **`apps/frontend/src/components/QuestProgressBar.tsx` [NEW]:**
  - Displays progress bar (`border-2 border-ink bg-surface`, fill in `bg-gold` `#e0a82e`) with accessible `role="progressbar"` attributes (`aria-valuenow`, `aria-valuemin`, `aria-valuemax`).
  - Paired with `BACK` button and `Q XX / YY` step indicator (`tabular-nums`).
- **`apps/frontend/src/pages/QuestPage.tsx` [MODIFY]:**
  - Manages step index (`0..questions.length - 1`) and `answers: Record<string, OptionId>` state.
  - Clicking **Back** returns to the previous question while preserving the selected answer (or navigates back to `/` on question 1).
  - Clicking an option highlights it in Owl Gold (`bg-gold text-ink-on-gold`), records the answer, and advances; on the final question, runs the evaluator and navigates to `/result` with `QuestEvaluationResult` in `location.state`.

### C. Dynamic Result Screen (`apps/frontend`)

- **`apps/frontend/src/data/careers.ts` [NEW]:**
  - Registry mapping each `CareerFormId` to its `formNumber`, sprite asset (falling back to `apps/frontend/assets/char/kennely.png` until form-specific sprites are added), and i18n key prefix.
- **`apps/frontend/src/components/RadarChart.tsx` [NEW]:**
  - Custom SVG 6-axis hexagon radar chart using `--color-gold-radar` (`#e0a82e55`) fill, `--color-gold` (`#e0a82e`) stroke, and `--color-ink` grid rings.
- **`apps/frontend/src/pages/ResultPage.tsx` [NEW]:**
  - Reads `QuestEvaluationResult` from `location.state` (with optional `?form=<careerId>` query param support for easy UI previewing of all 6 forms).
  - Renders dynamically based on `result`:
    - Top bar: `RESULT READY!` + `RETAKE` button (`/quest`).
    - Hero identity: `"You are..."`, career title (`DEV KEN`, `LAB KEN`, `SLEUTH KEN`, `ARTIST KEN`, `CHEF KEN`, etc.), `FORM #0X of N forms`, and sprite frame (`bg-sprite-bg border-4 border-ink`).
    - `<RadarChart stats={result.stats} />` + `"Why This Career?"` narrative card (`bg-sage-surface`).
    - Metrics strip: Job Role, Match Confidence (`result.confidence%`), Core Focus.
    - Runner-up / Compatible career cards (`result.runnerUps`).
- **`apps/frontend/src/App.tsx` [MODIFY]:** Register `<Route path="/result" element={<ResultPage />} />`.
- **`apps/frontend/src/i18n/locales/en.json` & `id.json` [MODIFY]:** Add translations for quest controls, placeholder questions, and career form descriptions.

### D. Expert Inference / Loading Progress Screen (`03` — Next Phase)

Simulates rule-engine / server processing between the final question (`/quest`) and the result screen (`/result`) with staged progress animations, live terminal-style logs, and a slot for the animated Ken GIF (asset handled by the user).

- **`apps/frontend/src/pages/InferencePage.tsx` [NEW]:**
  - **Entry & Guard:** Receives `{ answers }` (and/or precomputed `{ result }`) via `location.state` from `QuestPage`. If visited directly without state, redirects cleanly to `/quest`.
  - **Layout (matching Screen `03` prototype):**
    1. **Top Eyebrow:** `>> OWLYAN PRODIGY ENGINE <<` (`font-mono`, `--color-sage-text`, uppercase tracking).
    2. **Sprite Card (`border-4 border-ink`):**
       - Upper canvas: warm cream backdrop (`bg-sprite-bg`) displaying the animated Ken GIF (temporary fallback: `apps/frontend/assets/char/kennely-animated.gif`; dedicated Ken loading GIF to be swapped in by the user).
       - Lower status bar (`bg-badge-dark`): `INFERENCE ENGINE` (`font-pixel text-gold`) on the left, live animated percentage `0% → 100%` (`font-pixel text-ink tabular-nums`) on the right.
    3. **Headline:** `MATCHING KEN'S LIFELONG CRAFT...` (`font-pixel`, centered uppercase).
    4. **Sequential Log Console (`border-4 border-ink bg-surface`):**
       - Reveals 4 processing stages synced to the progress percentage:
         - Completed stages display `[OK]` in `--color-sage-text` (`#5ec2af`).
         - Current active stage displays `[..]` in `--color-alert` (`#ff6b57`) with a subtle blink/pulse animation.
         - Stages (localized in `en.json` & `id.json`):
           1. `0% → 25%`: Owlyan lifespan horizon check
           2. `25% → 55%`: Trait & answer scoring
           3. `55% → 80%`: Matching 6 Owlyan career forms
           4. `80% → 100%`: Preparing Kennely career card
    5. **Animated Progress Bar (`role="progressbar"`):**
       - Bordered track (`border-4 border-ink bg-surface`) with smooth/stepped `bg-gold` (`#e0a82e`) fill and a crisp vertical leading-edge cursor (`border-r-2 border-ink`) matching the prototype.
    6. **Footer Note:** Small centered caption (`text-sage-text`), e.g. `Processed locally in browser. Zero account required.` (ready to update once backend evaluation is wired).
  - **Animation & Async Timing:**
    - Runs a staged progression (~`2.4s–2.8s` total) synced between the `%` readout, progress bar width, and active log line.
    - Structured around `Promise.all([minProgressAnimation, evaluateAsync(answers)])` so when real server evaluation (`POST /api/quest/evaluate`) is added later, the screen naturally waits for both the server response and the loading animation before navigating to `/result` (`replace: true` so browser Back returns to `/quest`, not a stuck loader).
    - Respects `prefers-reduced-motion: reduce` (shortens/skips transition motion cleanly) and clears all timers/animation frames on unmount.
- **`apps/frontend/src/pages/QuestPage.tsx` [MODIFY]:**
  - On the final question, navigate to `/inference` with `{ answers }` in `location.state` instead of jumping straight to `/result`.
- **`apps/frontend/src/App.tsx` [MODIFY]:**
  - Register `<Route path="/inference" element={<InferencePage />} />`.
- **`apps/frontend/src/i18n/locales/en.json` & `id.json` [MODIFY]:**
  - Add `inference.*` keys (`eyebrow`, `engineLabel`, `headline`, `logs.0..3`, `footerNote`, `spriteAlt`, `progressLabel`).

---

## 5. Future Rules Authoring Checklist (When Ready)

When you design the actual expert-system rules, only these pieces need to be filled in:

1. **Define the 6 radar axes** and exact labels (replacing `axis1..axis6`).
2. **Author the question bank** (`Q1..Q12`, options `A–E`, and how each option affects traits/facts).
3. **Author the production rules** (`IF <trait/fact conditions> THEN <career score + reasoning key>`).
4. **Decide execution location:** Keep `evaluateQuest` pure in `@kennely-quest/shared` (client-side) or expose it via `apps/backend` (`POST /api/quest/evaluate`).
5. **Add form sprites** to `apps/frontend/assets/char/` and update `src/data/careers.ts`.

---

## 6. Verification Plan

1. **Automated:**
   - `./node_modules/.bin/tsc -p apps/frontend/tsconfig.json --noEmit`
   - `./apps/frontend/node_modules/.bin/vite build apps/frontend`
   - Unit tests (`bun test`) verifying the evaluator contract and that every `CareerFormId` renders valid `0–100` stats and confidence values.
2. **Manual:**
   - Step through `/quest` from Q1 to the end, checking that the progress bar updates smoothly, **Back** restores prior selections, and `EN`/`ID` switching updates all strings.
   - Verify `/result` dynamically updates title, `FORM #0X`, radar polygon, confidence %, reasoning card, and runner-ups across different `CareerFormId` values (e.g. via `?form=dev`, `?form=lab`, `?form=sleuth`, `?form=artist`, `?form=chef`).
