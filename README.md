# Leitner Box

A client-side React + TypeScript reference implementation of the web programming assignment, including the two bonus features. No server, account, or external database is needed.

## Run locally

Use Node.js 22 (or a compatible supported Node version). Install pnpm if it is not already available:

```sh
npm install -g pnpm
pnpm install
pnpm dev
```

Open the localhost URL printed by Vite. The first install creates `pnpm-lock.yaml`; commit that real generated lockfile if you use this project as part of your own repository. The archive intentionally does not contain a fabricated lockfile or `node_modules`.

If you prefer npm, run `npm install` and `npm run dev`. Use only one package manager and commit its corresponding lockfile.

## Verification

```sh
pnpm typecheck
pnpm lint
pnpm test
pnpm build
pnpm preview
```

`pnpm test` compiles and executes five independent logic test suites. See `docs/VERIFICATION.md` for the checks completed in the archive's creation environment and the browser tests you still need to run.

## Features

- Create, view, rename and delete decks; create, edit and delete regular cards.
- Five Leitner boxes with 1, 2, 4, 8 and 16 day review intervals; testing mode uses minutes.
- Due-card counts, ordered review sessions, correct/incorrect answers, early ending and session results.
- LocalStorage persistence and recovery from invalid data; unfinished sessions resume on reload.
- Timed mode: 15 seconds per card, warning at five seconds, timeout scoring and duplicate-answer guards.
- Search across questions and answers, filter by due status, and import/export JSON backups.
- Cloze cards with independent review state and progress-preserving edits.
- Bonus: single-level Undo/Redo in normal review sessions; independent written exams with automatic correction and mistake summaries.
- Responsive CSS, keyboard focus, reduced-motion support, empty/error/loading states.

## Cloze cards

Enter `The capital of [[Iran]] is [[Tehran]].` to create two cards. Each card hides only its own blank and reveals the full sentence. Editing the source updates questions and answers while preserving the IDs, boxes and review dates of matched blanks. New blanks start in Box 1. Identical repeated blanks are matched by context first, then occurrence order; genuinely ambiguous edits may require manual care.

## Data storage

Data is stored under `leitner-box:v1` in LocalStorage. Invalid saved data falls back to an empty workspace with a warning and is replaced by the new state. Export backups before intentionally testing corrupted data. JSON import validates the entire deck/card dataset before replacing it after confirmation. Settings remain unchanged during import. The backup includes cloze metadata, but not settings, review history or active sessions.

Undo/Redo history is session-local and cleared on completion or reload. The written exam covers all cards in a deck, compares case-sensitive trimmed strings (full sentences for cloze cards), and never modifies scheduling. Exam progress is temporary.

## Source layout

```text
src/
  components/   Forms, navigation, study/exam and results pages
  hooks/        useLeitner and useCardTimer
  types/        TypeScript data models
  utils/        Pure scheduling, session, cloze, filtering and exam logic;
                persistence, JSON transfer, tests
  App.tsx       Page coordination and state wiring
  App.css       Component styling and responsive layouts
  index.css     Global styles and design tokens
  main.tsx      React entry point
```

## Coursework and submission

This is a consolidated reference project, not a pre-verified coursework submission. The assignment requires students to author their own PRD, AGENTS instructions and types, document the genuine development process, and commit the required documentation before implementation. `PRD.md` and `AGENTS.md` are explicitly marked worksheets for your own writing. Do not represent generated code or retroactive commits as your own earlier work. Use the reference to understand, review and test your implementation. The report outline in `docs/REPORT_OUTLINE.md` is not a finished PDF report. Write your own report, based on your actual work and test evidence, export it as a PDF (at most five pages), and follow the course's submission instructions.
