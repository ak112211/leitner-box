import { useEffect, useState } from 'react';
import { useLeitner } from './hooks/useLeitner';
import { getDueCards, getNextReviewAt, isDue } from './utils/leitner';
import Navigation from './components/Navigation';
import type { NavigationPage } from './components/Navigation';
import DeckForm from './components/DeckForm';
import DeckList from './components/DeckList';
import FlashcardForm from './components/FlashcardForm';
import FlashcardList from './components/FlashcardList';
import ClozeForm from './components/ClozeForm';
import SettingsPage from './components/SettingsPage';
import AllCardsPage from './components/AllCardsPage';
import ImportExport from './components/ImportExport';
import StudyPage from './components/StudyPage';
import StudyResults from './components/StudyResults';
import WrittenExam from './components/WrittenExam';
import './App.css';
export default function App() {
    const api = useLeitner();
    const { state, result } = api;
    const [view, setView] = useState<'browse' | 'settings' | 'all-cards' | 'study' | 'exam'>(state.session ? 'study' : 'browse');
    const [selectedDeckId, setSelectedDeckId] = useState<string | null>(state.session?.deckId ?? null);
    const [editingDeckId, setEditingDeckId] = useState<string | null>(null);
    const [editingCardId, setEditingCardId] = useState<string | null>(null);
    const [error, setError] = useState('');
    const [now, setNow] = useState(Date.now);
    useEffect(() => { const tick = () => setNow(Date.now()); const interval = window.setInterval(tick, 1000); document.addEventListener('visibilitychange', tick); return () => { window.clearInterval(interval); document.removeEventListener('visibilitychange', tick); }; }, []);
    const selectedDeck = state.decks.find(d => d.id === selectedDeckId);
    const editingDeck = state.decks.find(d => d.id === editingDeckId);
    const editingCard = state.cards.find(c => c.id === editingCardId && c.deckId === selectedDeckId);
    function resetSelection() { setSelectedDeckId(null); setEditingDeckId(null); setEditingCardId(null); setError(''); }
    function navigate(page: NavigationPage) { resetSelection(); setView(page === 'decks' ? 'browse' : page); }
    function openDeck(id: string) { setSelectedDeckId(id); setEditingDeckId(null); setEditingCardId(null); setError(''); setView('browse'); }
    let content;
    if (state.session) {
        content = <StudyPage session={state.session} cards={state.cards} onAnswer={api.answerCard} onFinish={api.finishSession} onUndo={api.undoAnswer} onRedo={api.redoAnswer} canUndo={api.canUndo} canRedo={api.canRedo}/>;
    }
    else if (view === 'study' && result) {
        content = <StudyResults result={result} onBack={() => setView('browse')}/>;
    }
    else if (view === 'settings') {
        content = <SettingsPage settings={state.settings} onTestModeChange={api.setTestMode} onTimedModeChange={api.setTimedMode} onNavigate={navigate}/>;
    }
    else if (view === 'all-cards') {
        content = <AllCardsPage decks={state.decks} cards={state.cards} now={now} onNavigate={navigate}/>;
    }
    else if (view === 'exam' && selectedDeck) {
        content = <WrittenExam key={selectedDeck.id} deckName={selectedDeck.name} cards={state.cards.filter(c => c.deckId === selectedDeck.id)} onBack={() => setView('browse')}/>;
    }
    else if (selectedDeck) {
        const deckCards = state.cards.filter(c => c.deckId === selectedDeck.id);
        const due = getDueCards(state.cards, selectedDeck.id, now);
        const nextReview = getNextReviewAt(state.cards, selectedDeck.id);
        content = <main><Navigation currentPage="decks" onNavigate={navigate}/><button className="secondary-button" onClick={() => navigate('decks')}>← Back to decks</button><h2 className="deck-heading" dir="auto">{selectedDeck.name}</h2><section className="study-overview"><div className="summary-grid"><div><strong>{deckCards.length}</strong><span>Flashcards</span></div><div><strong>{due.length}</strong><span>Ready to review</span></div><div><strong>{state.settings.timedMode ? '15s' : 'Off'}</strong><span>Timer</span></div></div><div className="actions"><button disabled={!due.length} onClick={() => { const result = api.startSession(selectedDeck.id); if (result) {
            setError(result);
            return;
        } setError(''); setEditingCardId(null); setView('study'); }}>Start study session</button><button className="secondary-button" disabled={!deckCards.length} onClick={() => { setEditingCardId(null); setError(''); setView('exam'); }}>Start written exam</button></div>{!due.length && <p className="muted">{nextReview !== null ? `Next review: ${new Date(nextReview).toLocaleString()}` : 'Add flashcards to start studying.'}</p>}{error && <p role="alert">{error}</p>}</section><h2>Flashcards</h2><div className="editor-grid">{!editingCard?.cloze && <FlashcardForm key={editingCard?.id ?? 'new-card'} initialCard={editingCard} onCancel={editingCard ? () => setEditingCardId(null) : undefined} onSave={(question, answer) => { const result = api.saveCard(selectedDeck.id, question, answer, editingCard?.id); if (!result)
            setEditingCardId(null); return result; }}/>}{(!editingCard || editingCard.cloze) && <ClozeForm key={editingCard?.cloze?.groupId ?? 'new-cloze'} initialSource={editingCard?.cloze?.source} onCancel={editingCard?.cloze ? () => setEditingCardId(null) : undefined} onSave={source => { const result = api.saveCloze(selectedDeck.id, source, editingCard?.cloze?.groupId); if (!result)
            setEditingCardId(null); return result; }}/>}</div><FlashcardList cards={deckCards} onEdit={id => { setEditingCardId(id); setError(''); }} onDelete={id => { setError(api.deleteCard(id) ?? ''); setEditingCardId(null); }}/></main>;
    }
    else {
        content = <main><Navigation currentPage="decks" onNavigate={navigate}/><h2>My Decks</h2>{state.settings.testMode && <p className="exam-note">Testing mode is enabled. Review intervals are measured in minutes.</p>}<section className="summary-grid dashboard-summary" aria-label="Learning overview"><div><strong>{state.decks.length}</strong><span>Decks</span></div><div><strong>{state.cards.length}</strong><span>Flashcards</span></div><div><strong>{state.cards.filter(c => isDue(c, now)).length}</strong><span>Ready to review</span></div></section><DeckForm key={editingDeck?.id ?? 'new-deck'} initialName={editingDeck?.name} onCancel={editingDeck ? () => setEditingDeckId(null) : undefined} onSave={name => { const result = api.saveDeck(name, editingDeck?.id); if (!result)
            setEditingDeckId(null); return result; }}/><DeckList decks={state.decks} cards={state.cards} now={now} onSelect={openDeck} onEdit={setEditingDeckId} onDelete={id => { api.deleteDeck(id); if (editingDeckId === id)
            setEditingDeckId(null); }}/><ImportExport data={{ decks: state.decks, cards: state.cards }} onImport={data => { const result = api.importData(data); if (!result)
            resetSelection(); return result; }}/></main>;
    }
    return <>{api.storageWarning && <div className="storage-warning" role="alert">{api.storageWarning}</div>}{content}</>;
}
