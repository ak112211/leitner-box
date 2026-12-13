import type { BoxNumber, Flashcard } from '../types/index.js';
export const REVIEW_INTERVALS: Record<BoxNumber, number> = { 1: 1, 2: 2, 3: 4, 4: 8, 5: 16 };
const NEXT_BOX: Record<BoxNumber, BoxNumber> = { 1: 2, 2: 3, 3: 4, 4: 5, 5: 5 };
export function getNextBox(box: BoxNumber, correct: boolean): BoxNumber { return correct ? NEXT_BOX[box] : 1; }
export function getReviewInterval(box: BoxNumber, testMode: boolean): number {
    return REVIEW_INTERVALS[box] * (testMode ? 60000 : 86400000);
}
export function reviewCard(card: Flashcard, correct: boolean, testMode: boolean, now: number): Flashcard {
    const box = getNextBox(card.box, correct);
    return { ...card, box, nextReviewAt: now + getReviewInterval(box, testMode) };
}
export function isDue(card: Flashcard, now: number): boolean { return card.nextReviewAt <= now; }
export function getDueCards(cards: Flashcard[], deckId: string, now: number): Flashcard[] {
    return cards.filter(c => c.deckId === deckId && isDue(c, now)).sort((a, b) => a.nextReviewAt - b.nextReviewAt);
}
export function getNextReviewAt(cards: Flashcard[], deckId: string): number | null {
    return cards.filter(c => c.deckId === deckId).reduce<number | null>((earliest, c) => earliest === null ? c.nextReviewAt : Math.min(earliest, c.nextReviewAt), null);
}
