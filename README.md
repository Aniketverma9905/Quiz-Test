# The AI Learning Companion — Teach, Don't Tell

An AI-powered Socratic learning companion built around the **Binary Search Concept Card** that guides learners through active problem solving instead of immediately giving away answers.

## Project Description (≤150 words)
The AI Learning Companion is a Socratic tutoring application designed around the principle *"Teach, Don't Tell."* Using the Binary Search Concept Card as its strict source of truth, the tutor guides learners to trace how Binary Search locates target `31` in `[3, 8, 12, 17, 23, 31, 38, 42, 56]`. Rather than revealing answers immediately, the application enforces a structured 3-turn interaction loop in server-side state: up to 1 neutral clarifying question, up to 2 progressive hints tailored to the learner's misconception, prompt-injection and off-topic redirection, and an explicit or Turn-3 worked solution reveal. A Gemini-powered backend evaluates learner reasoning via structured JSON responses while keeping API keys secure on the server, concluding each run with an evidence-based understanding label (*Demonstrated Understanding*, *Developing*, or *Getting Started*) and a personalised next-step recommendation.

## Tech Stack
- **Backend:** Node.js (zero-dependency HTTP server + server-side state machine)
- **AI Integration:** Google Gemini API (`gemini-2.5-flash`) via structured JSON output, with a clearly labelled rule-based fallback if the provider is unavailable
- **Frontend:** Vanilla HTML, CSS, and JavaScript
- **Testing:** Built-in `node:test` runner

## Setup Instructions
1. Clone or open the project directory.
2. Copy `.env.example` to `.env` and add your Gemini API key:
   ```bash
   cp .env.example .env
   ```
   Set `GEMINI_API_KEY=your_actual_key` inside `.env`.
3. Start the server:
   ```bash
   npm start
   ```
4. Open `http://localhost:3000` in your browser.
5. Run automated tests:
   ```bash
   npm test
   ```

## AI Architecture & Prompt Structure
- **Server-Side Proxy:** `GEMINI_API_KEY` is read exclusively in `src/server.js` / `src/tutorEngine.js` and is never exposed to browser code.
- **Concept-Grounded System Prompt:** `buildSystemPrompt()` embeds the exact Binary Search Concept Card, reference trace (`mid`: `4 → 6 → 5`, `low=5`, `high=5`, index `5`, `3` middle elements inspected), and strict non-spoiler rules.
- **Structured JSON Output:** The model returns `{ classification, observed_gap, tutor_message, next_step_recommendation }`.
- **Application-Enforced Limits:** Turn count (`max 3`), hint count (`max 2`, or `max 1` if clarification was used in Turn 1), clarification flag (`max 1`), and solution reveal are enforced deterministically in `src/tutorEngine.js`.

## Interaction Flow
1. **Turn 1:** Correct → Summary (`Demonstrated Understanding`). Missing info → 1 neutral clarification. Otherwise → Hint 1.
2. **Turn 2:** Correct → Summary (`Developing` if hinted, `Demonstrated Understanding` if only clarified). Otherwise → next applicable hint.
3. **Turn 3:** Correct → Summary. Otherwise → Worked solution revealed + Summary (`Getting Started`).
4. **Show Solution / Redirects:** Explicit "Show Solution" ends the run immediately (`Getting Started`). Empty, off-topic, and prompt-injection inputs consume a turn without counting as hints or revealing prompts.
5. **Start New Run:** Resets all counters, flags, and conversation context.

## Known Limitations
- In-memory session storage resets if the Node.js server restarts.
- When `GEMINI_API_KEY` is unset or the AI provider fails, the app switches to a clearly labelled rule-based fallback evaluator.
