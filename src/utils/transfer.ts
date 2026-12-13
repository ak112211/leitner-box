import type { Deck, Flashcard } from '../types/index.js';
import { isAppState } from './storage.js';
export interface DeckCardData {
    decks: Deck[];
    cards: Flashcard[];
}
export function parseImport(text: string): DeckCardData {
    let parsed: unknown;
    try {
        parsed = JSON.parse(text);
    }
    catch {
        throw new Error('The selected file is not valid JSON.');
    }
    if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed) || !('decks' in parsed) || !('cards' in parsed))
        throw new Error('The file must contain decks and cards.');
    const candidate = { decks: parsed.decks, cards: parsed.cards, session: null, settings: { testMode: false, timedMode: false } };
    if (!isAppState(candidate))
        throw new Error('The file contains invalid decks or flashcards.');
    return { decks: candidate.decks, cards: candidate.cards };
}
export function exportData(data: DeckCardData): void {
    const url = URL.createObjectURL(new Blob([JSON.stringify({ decks: data.decks, cards: data.cards }, null, 2)], { type: 'application/json' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = 'leitner-backup.json';
    document.body.append(link);
    try {
        link.click();
    }
    finally {
        link.remove();
        window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    }
}
