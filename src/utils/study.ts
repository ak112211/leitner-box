import type { AppState, StudySession } from '../types/index.js';
import { getDueCards, reviewCard } from './leitner.js';
export function createStudySession(state: AppState, deckId: string, now: number, id: string): StudySession | null {
    if (state.session || !state.decks.some(d => d.id === deckId))
        return null;
    const cards = getDueCards(state.cards, deckId, now);
    if (!cards.length)
        return null;
    return { id, deckId, cardIds: cards.map(c => c.id), currentIndex: 0, correctCount: 0, incorrectCount: 0, changedBoxCount: 0, timeoutCount: 0, startedAt: now, timedMode: state.settings.timedMode };
}
export function getSessionResult(session: StudySession, now: number) {
    const reviewedCount = session.correctCount + session.incorrectCount;
    return { totalCards: session.cardIds.length, reviewedCount, correctCount: session.correctCount, incorrectCount: session.incorrectCount, changedBoxCount: session.changedBoxCount, timeoutCount: session.timeoutCount, successRate: reviewedCount ? Math.round(session.correctCount / reviewedCount * 100) : 0, durationMs: Math.max(0, now - session.startedAt), timedMode: session.timedMode };
}
export function recordStudyAnswer(state: AppState, sessionId: string, cardId: string, correct: boolean, now: number, timedOut = false) {
    const session = state.session;
    if (!session || session.id !== sessionId || session.cardIds[session.currentIndex] !== cardId || (timedOut && !session.timedMode))
        return null;
    const card = state.cards.find(c => c.id === cardId && c.deckId === session.deckId);
    if (!card)
        return null;
    const isCorrect = correct && !timedOut;
    const updatedCard = reviewCard(card, isCorrect, state.settings.testMode, now);
    const updatedSession: StudySession = { ...session, currentIndex: session.currentIndex + 1, correctCount: session.correctCount + Number(isCorrect), incorrectCount: session.incorrectCount + Number(!isCorrect), changedBoxCount: session.changedBoxCount + Number(card.box !== updatedCard.box), timeoutCount: session.timeoutCount + Number(timedOut) };
    const finished = updatedSession.currentIndex >= updatedSession.cardIds.length;
    const updatedState: AppState = { ...state, cards: state.cards.map(c => c.id === cardId ? updatedCard : c), session: finished ? null : updatedSession };
    return { state: updatedState, result: finished ? getSessionResult(updatedSession, now) : null };
}
export interface ReviewHistory {
    before: AppState;
    after: AppState;
}
export interface RuntimeState {
    state: AppState;
    result: ReturnType<typeof getSessionResult> | null;
    undo: ReviewHistory | null;
    redo: ReviewHistory | null;
}
export function freshRuntime(state: AppState): RuntimeState { return { state, result: null, undo: null, redo: null }; }
export function answerWithHistory(previous: RuntimeState, sessionId: string, cardId: string, correct: boolean, now: number, timedOut = false): RuntimeState {
    const updated = recordStudyAnswer(previous.state, sessionId, cardId, correct, now, timedOut);
    if (!updated)
        return previous;
    return { ...updated, undo: !previous.state.session?.timedMode && updated.state.session ? { before: previous.state, after: updated.state } : null, redo: null };
}
export function undoAnswer(previous: RuntimeState): RuntimeState {
    if (!previous.state.session || previous.state.session.timedMode || !previous.undo)
        return previous;
    return { state: previous.undo.before, result: null, undo: null, redo: previous.undo };
}
export function redoAnswer(previous: RuntimeState): RuntimeState {
    if (!previous.state.session || previous.state.session.timedMode || !previous.redo)
        return previous;
    return { state: previous.redo.after, result: null, undo: previous.redo, redo: null };
}
