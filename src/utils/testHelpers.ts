import type { Flashcard } from '../types/index.js';
export function expect(condition: boolean, message: string): void { if (!condition)
    throw new Error(message); }
export function equal(actual: unknown, expected: unknown, message: string): void { expect(Object.is(actual, expected), `${message}: expected ${String(expected)}, received ${String(actual)}`); }
export function rejects(fn: () => unknown, message: string): void { let rejected = false; try {
    fn();
}
catch {
    rejected = true;
} expect(rejected, message); }
export function sampleCard(id = 'card-1', deckId = 'deck-1'): Flashcard { return { id, deckId, question: 'What is HTML?', answer: 'HyperText Markup Language', box: 1, nextReviewAt: 1000 }; }
