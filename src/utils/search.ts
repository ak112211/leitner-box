import type { Flashcard } from '../types/index.js';
import { isDue } from './leitner.js';
export type ReviewFilter = 'all' | 'due' | 'not-due';
export function filterCards(cards: Flashcard[], search: string, filter: ReviewFilter, now: number): Flashcard[] {
    const query = search.trim().toLowerCase();
    return cards.filter(c => (c.question.toLowerCase().includes(query) || c.answer.toLowerCase().includes(query)) && (filter === 'all' || (filter === 'due' ? isDue(c, now) : !isDue(c, now))));
}
