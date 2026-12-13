import type { AppState, Deck, Flashcard, Settings, StudySession, ClozeInfo } from '../types/index.js';
import { getClozeFaces } from './cloze.js';
export const STORAGE_KEY = 'leitner-box:v1';
export function createInitialState(): AppState { return { decks: [], cards: [], session: null, settings: { testMode: false, timedMode: false } }; }
function isObject(v: unknown): v is Record<string, unknown> { return typeof v === 'object' && v !== null && !Array.isArray(v); }
function nonempty(v: unknown): v is string { return typeof v === 'string' && v.trim().length > 0; }
function count(v: unknown): v is number { return typeof v === 'number' && Number.isSafeInteger(v) && v >= 0; }
function date(v: unknown): v is number { return count(v) && v <= 8.64e15; }
function isDeck(v: unknown): v is Deck { return isObject(v) && nonempty(v.id) && nonempty(v.name); }
function isCloze(v: unknown): v is ClozeInfo { return isObject(v) && nonempty(v.groupId) && nonempty(v.source) && count(v.blankIndex); }
function isFlashcard(v: unknown): v is Flashcard {
    return isObject(v) && nonempty(v.id) && nonempty(v.deckId) && nonempty(v.question) && nonempty(v.answer) && (v.box === 1 || v.box === 2 || v.box === 3 || v.box === 4 || v.box === 5) && date(v.nextReviewAt) && (v.cloze === undefined || isCloze(v.cloze));
}
function isSettings(v: unknown): v is Settings { return isObject(v) && typeof v.testMode === 'boolean' && typeof v.timedMode === 'boolean'; }
function isSession(v: unknown): v is StudySession {
    return isObject(v) && nonempty(v.id) && nonempty(v.deckId) && Array.isArray(v.cardIds) && v.cardIds.length > 0 && v.cardIds.every(nonempty) && new Set(v.cardIds).size === v.cardIds.length && count(v.currentIndex) && v.currentIndex < v.cardIds.length && count(v.correctCount) && count(v.incorrectCount) && count(v.changedBoxCount) && count(v.timeoutCount) && date(v.startedAt) && typeof v.timedMode === 'boolean' && v.correctCount + v.incorrectCount === v.currentIndex && v.changedBoxCount <= v.currentIndex && v.timeoutCount <= v.incorrectCount && (v.timedMode || v.timeoutCount === 0);
}
function validateClozeGroups(cards: Flashcard[]): boolean {
    const groups = new Map<string, Flashcard[]>();
    for (const card of cards)
        if (card.cloze) {
            const id = card.cloze.groupId;
            groups.set(id, [...(groups.get(id) ?? []), card]);
        }
    try {
        for (const group of groups.values()) {
            const first = group[0];
            if (!first.cloze)
                return false;
            const faces = getClozeFaces(first.cloze.source);
            if (faces.length !== group.length)
                return false;
            const seen = new Set<number>();
            for (const card of group) {
                const info = card.cloze;
                if (!info || info.source !== first.cloze.source || card.deckId !== first.deckId || seen.has(info.blankIndex))
                    return false;
                const face = faces[info.blankIndex];
                if (!face || card.question !== face.question || card.answer !== face.answer)
                    return false;
                seen.add(info.blankIndex);
            }
        }
        return true;
    }
    catch {
        return false;
    }
}
export function isAppState(v: unknown): v is AppState {
    if (!isObject(v) || !Array.isArray(v.decks) || !v.decks.every(isDeck) || !Array.isArray(v.cards) || !v.cards.every(isFlashcard) || !isSettings(v.settings) || (v.session !== null && !isSession(v.session)))
        return false;
    const decks = v.decks;
    const cards = v.cards;
    const session = v.session;
    const deckIds = new Set(decks.map(d => d.id));
    if (deckIds.size !== decks.length || new Set(decks.map(d => d.name.trim().toLowerCase())).size !== decks.length || new Set(cards.map(c => c.id)).size !== cards.length || cards.some(c => !deckIds.has(c.deckId)) || !validateClozeGroups(cards))
        return false;
    if (session && (!deckIds.has(session.deckId) || session.cardIds.some(id => !cards.some(c => c.id === id && c.deckId === session.deckId))))
        return false;
    return true;
}
export function loadState(): {
    state: AppState;
    warning: string;
} {
    try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw === null)
            return { state: createInitialState(), warning: '' };
        const parsed: unknown = JSON.parse(raw);
        if (isAppState(parsed))
            return { state: parsed, warning: '' };
    }
    catch (error) {
        console.warn('Could not restore saved data:', error);
    }
    return { state: createInitialState(), warning: 'Saved data was unavailable or invalid. An empty workspace was loaded.' };
}
export function saveState(state: AppState): string {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
        return '';
    }
    catch (error) {
        console.warn('Could not save:', error);
        return 'Browser storage is unavailable or full. Export a JSON backup before leaving.';
    }
}
