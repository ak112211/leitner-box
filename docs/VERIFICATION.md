# Verification record

## Checks performed while assembling this archive

- Node.js 22.16.0 and global TypeScript 5.8.3 were available.
- All 32 `.ts`/`.tsx` source files parsed with zero TypeScript syntax diagnostics.
- `npm test` succeeded using the global compiler: Leitner, cloze, study/history, storage/import/search, and written-exam suites all passed.
- A test fixture initially inferred `box` as a generic number; it was corrected by declaring the fixture as `Flashcard`, then all tests were rerun successfully.
- The package registry was unreachable (DNS error). Dependencies could not be installed; full React/Vite type checking, ESLint, production build and browser interaction tests have not been performed in this environment. No generated dependency lockfile is included. These checks are still required locally.

## Manual acceptance checks — run locally and record real results

- [ ] Create a deck; reject whitespace-only and duplicate names; create/edit/delete cards; confirm deck deletion; reload.
- [ ] Test all five box transitions; enable testing mode and check actual next-review times.
- [ ] Start a due-card session; verify oldest-first ordering, hidden answers, correct/incorrect counts, changed boxes, duration and early ending. Verify no due cards prevents starting and shows next review.
- [ ] Reload in the middle of a session and check the same unanswered card and counts.
- [ ] Test timed mode: warning, expiration, rapid double click, switch tabs, reload current card and end the session.
- [ ] Corrupt storage with test data and reload; try a card missing its box. Back up first.
- [ ] Export and reimport a valid backup; reject malformed and invalid files without modifying existing data.
- [ ] Combine case-insensitive question/answer search and due-status filtering; clear filters.
- [ ] Test mobile widths (320, 375, 768 px), keyboard navigation, focus and reduced motion.
- [ ] Create/edit/delete cloze blanks; verify surviving IDs, box numbers and timestamps; reload and export/reimport.
- [ ] Undo and redo exact state; submit a new answer after undo; ensure history clears on refresh and session completion and is disabled in timed mode.
- [ ] Complete a written exam; check trimmed answers, wrong-answer details and unchanged deck/card exports before/after.
- [ ] Run typecheck, lint, test, production build and preview.
- [ ] Write your own PRD, AGENTS and report in accordance with course rules; retain genuine commit history and generated lockfile.
