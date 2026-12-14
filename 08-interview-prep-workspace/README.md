# Assignment 02 — AI Interview Preparation Workspace

Independent MERN mini-app for creating interview preparation profiles, generating tailored practice question sets, evaluating candidate answers with rubric-based feedback, and reviewing saved feedback history.

## Architecture

- **Stateless AI calls**: Each generation or evaluation call loads the saved `InterviewProfile` from MongoDB and passes the profile, rubric, and question/answer explicitly—no conversation memory is used. Saving an `AnswerReview` persists feedback for future review; it does not feed prior turns back into the model as chat memory.
- **Separate prompts**:
  - `server/prompts/interviewerPrompt.js` generates numbered plain-text questions matched to role, experience level, topics, and rubric (`conceptual` or `coding`).
  - `server/prompts/evaluatorPrompt.js` evaluates correctness, missing/inaccurate concepts, reasoning quality, and one concrete improvement while treating candidate answers strictly as untrusted data.
- **Error handling**: `400` for invalid input, `404` for missing profile, `502` for AI provider failures or empty output (without saving any document), and `500` for database errors.

## Setup

1. Install dependencies:
   ```bash
   cd server && npm install
   cd ../client && npm install
   ```

2. Configure `server/.env` from `server/.env.example`:
   ```env
   PORT=5000
   MONGO_URI=mongodb://127.0.0.1:27017/interview_prep_workspace
   CLIENT_ORIGIN=http://localhost:5173
   GEMINI_API_KEY=your_gemini_api_key_here
   GEMINI_MODEL=gemini-2.5-flash
   ```

3. Run validation tests (no DB or API key required):
   ```bash
   cd server && npm test
   ```

4. Optionally seed sample profiles:
   ```bash
   cd server && npm run seed:profiles
   ```

5. Start backend and frontend:
   ```bash
   cd server && npm run dev
   cd ../client && npm run dev
   ```

## API Endpoints

- `POST /api/profiles` — Create a validated `InterviewProfile` (`201`).
- `GET /api/profiles` — List saved profiles (`200`).
- `POST /api/practice/generate` — Generate and persist a `PracticeSet` (`questionCount` 1–10, optional `rubricType`: `conceptual` | `coding`) (`201`).
- `POST /api/practice/review` — Evaluate an answer and persist an `AnswerReview` (`201`).
- `GET /api/profiles/:id/reviews` — List saved `AnswerReview`s for a profile (`200`).
- `GET /api/profiles/:id/practice-sets` — List saved `PracticeSet`s for a profile (`200`).
