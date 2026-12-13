import { useState, useEffect } from 'react';
import type { AppState, Flashcard, Settings } from '../types';
import { loadState, saveState, isAppState } from '../utils/storage';
import { createStudySession, getSessionResult, freshRuntime, answerWithHistory, undoAnswer, redoAnswer } from '../utils/study';
import { reconcileCloze, deleteClozeCard } from '../utils/cloze';
import type { DeckCardData } from '../utils/transfer';
export function useLeitner() {
    const [loaded] = useState(loadState);
    const [runtime, setRuntime] = useState(() => freshRuntime(loaded.state));
    const [storageError, setStorageError] = useState('');
    const { state, result } = runtime;
    useEffect(() => { setStorageError(saveState(state)); }, [state]);
    function setState(update: (prev: AppState) => AppState) { setRuntime(prev => ({ ...prev, state: update(prev.state), undo: null, redo: null })); }
    function saveDeck(name: string, id?: string): string | null {
        if (state.session)
            return 'End the study session before editing decks.';
        const trimmed = name.trim();
        if (!trimmed)
            return 'Deck name cannot be empty.';
        if (state.decks.some(d => d.id !== id && d.name.trim().toLowerCase() === trimmed.toLowerCase()))
            return 'A deck with this name already exists.';
        if (id && !state.decks.some(d => d.id === id))
            return 'Deck does not exist.';
        const deck = { id: id ?? crypto.randomUUID(), name: trimmed };
        setState(prev => ({ ...prev, decks: id ? prev.decks.map(d => d.id === id ? deck : d) : [...prev.decks, deck] }));
        return null;
    }
    function deleteDeck(id: string) { setState(prev => ({ ...prev, decks: prev.decks.filter(d => d.id !== id), cards: prev.cards.filter(c => c.deckId !== id), session: prev.session?.deckId === id ? null : prev.session })); }
    function saveCard(deckId: string, question: string, answer: string, id?: string): string | null {
        if (state.session)
            return 'End the study session before editing cards.';
        question = question.trim();
        answer = answer.trim();
        if (!question || !answer)
            return 'Question and answer cannot be empty.';
        if (!state.decks.some(d => d.id === deckId))
            return 'Deck does not exist.';
        const previous = state.cards.find(c => c.id === id && c.deckId === deckId);
        if (id && !previous)
            return 'Card does not exist.';
        if (previous?.cloze)
            return 'Edit this card using the cloze editor.';
        const card: Flashcard = previous ? { ...previous, question, answer } : { id: crypto.randomUUID(), deckId, question, answer, box: 1, nextReviewAt: Date.now() };
        setState(prev => ({ ...prev, cards: id ? prev.cards.map(c => c.id === id ? card : c) : [...prev.cards, card] }));
        return null;
    }
    function saveCloze(deckId: string, source: string, existingGroupId?: string): string | null {
        if (state.session)
            return 'End the study session before editing cards.';
        if (!state.decks.some(d => d.id === deckId))
            return 'Deck does not exist.';
        const groupId = existingGroupId ?? crypto.randomUUID();
        const previous = state.cards.filter(c => c.cloze?.groupId === groupId);
        if (existingGroupId && (!previous.length || previous.some(c => c.deckId !== deckId)))
            return 'Cloze group does not exist.';
        try {
            const cards = reconcileCloze(source, deckId, groupId, previous, Date.now(), () => crypto.randomUUID());
            setState(prev => ({ ...prev, cards: [...prev.cards.filter(c => c.cloze?.groupId !== groupId), ...cards] }));
            return null;
        }
        catch (error) {
            return error instanceof Error ? error.message : 'Could not save cloze cards.';
        }
    }
    function deleteCard(id: string): string | null {
        try {
            const cards = deleteClozeCard(state.cards, id);
            const groupId = state.cards.find(c => c.id === id)?.cloze?.groupId;
            const affected = groupId ? state.cards.filter(c => c.cloze?.groupId === groupId).map(c => c.id) : [id];
            setState(prev => ({ ...prev, cards, session: prev.session?.cardIds.some(cardId => affected.includes(cardId)) ? null : prev.session }));
            return null;
        }
        catch (error) {
            return error instanceof Error ? error.message : 'Could not delete card.';
        }
    }
    function updateSettings(update: Partial<Settings>) { setState(prev => ({ ...prev, settings: { ...prev.settings, ...update } })); }
    function startSession(deckId: string): string | null {
        if (state.session)
            return 'A study session is already running.';
        const session = createStudySession(state, deckId, Date.now(), crypto.randomUUID());
        if (!session)
            return 'No flashcards are ready for review.';
        setRuntime(prev => prev.state.session ? prev : freshRuntime({ ...prev.state, session }));
        return null;
    }
    function answerCard(sessionId: string, cardId: string, correct: boolean, timedOut = false) { const now = Date.now(); setRuntime(prev => answerWithHistory(prev, sessionId, cardId, correct, now, timedOut)); }
    function finishSession(sessionId: string) { const now = Date.now(); setRuntime(prev => prev.state.session?.id === sessionId ? { ...freshRuntime({ ...prev.state, session: null }), result: getSessionResult(prev.state.session, now) } : prev); }
    function importData(data: DeckCardData): string | null {
        if (state.session)
            return 'End your study session before importing data.';
        if (!isAppState({ ...state, ...data, session: null }))
            return 'Invalid import data.';
        setRuntime(prev => prev.state.session ? prev : freshRuntime({ ...prev.state, ...data, session: null }));
        return null;
    }
    return { state, result, storageWarning: storageError || loaded.warning, saveDeck, deleteDeck, saveCard, deleteCard, saveCloze, setTestMode: (testMode: boolean) => updateSettings({ testMode }), setTimedMode: (timedMode: boolean) => updateSettings({ timedMode }), startSession, answerCard, finishSession, importData, undoAnswer: () => setRuntime(undoAnswer), redoAnswer: () => setRuntime(redoAnswer), canUndo: !!state.session && !state.session.timedMode && !!runtime.undo, canRedo: !!state.session && !state.session.timedMode && !!runtime.redo };
}
