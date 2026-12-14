# Assignment 03 — AI Project Submission Review Dashboard

Independent MERN mini-app for creating assignment rubrics, recording synthetic student submissions (summary + optional code excerpt), generating unapproved AI draft reviews, and explicitly editing/approving final feedback before release.

## Key Design Decisions

- **AI suggestions vs. application state transitions**: The LLM only generates an unapproved `draftFeedback` string grounded in the rubric and supplied evidence. Application state transitions (`draft` -> `approved`, `pending` -> `reviewed`, repeat-approval `409` rejection) are enforced deterministically by Express/Mongoose controllers and require explicit instructor action.
- **Anti-injection & no-fabrication grounding**: `server/prompts/reviewPrompt.js` separates the authoritative rubric from untrusted student submission text/code comments, forbids claiming code execution or repository inspection, and requires flagging missing evidence explicitly.
- **Multiple comparison drafts (Bonus)**: Instructors can generate additional drafts for comparison without overwriting an already-approved review.

## Setup

1. Install dependencies:
   ```bash
   cd server && npm install
   cd ../client && npm install
   ```

2. Configure `server/.env` from `server/.env.example`.

3. Run validation tests (no DB or API key required):
   ```bash
   cd server && npm test
   ```

4. Optionally seed mock rubric and synthetic submission:
   ```bash
   cd server && npm run seed:mock
   ```

5. Start backend and frontend:
   ```bash
   cd server && npm run dev
   cd ../client && npm run dev
   ```

## API Endpoints

- `POST /api/rubrics` / `GET /api/rubrics` — Create (`201`) and list (`200`) rubrics.
- `POST /api/submissions` / `GET /api/submissions` — Create (`201`) and list (`200`) submissions.
- `POST /api/submissions/:id/reviews` — Generate and persist an unapproved AI draft review (`201`).
- `GET /api/submissions/:id/reviews` — List drafts and approved reviews for a submission (`200`).
- `PATCH /api/reviews/:id/approve` — Save `finalFeedback`, mark review `approved` and submission `reviewed` (`200`), or return `409` if already approved.
