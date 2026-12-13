import type { Deck, Flashcard } from '../types';
import { isDue } from '../utils/leitner';
import EmptyState from './EmptyState';

interface Props {
    decks: Deck[];
    cards: Flashcard[];
    now: number;
    onSelect: (id: string) => void;
    onEdit: (id: string) => void;
    onDelete: (id: string) => void;
}

export default function DeckList({ decks, cards, now, onSelect, onEdit, onDelete }: Props) {
    if (!decks.length)
        return <EmptyState title="No decks yet" description="Create your first deck to start learning."/>;
    return <div className="deck-list">{decks.map(deck => { const own = cards.filter(c => c.deckId === deck.id); const due = own.filter(c => isDue(c, now)).length; return <article className="deck-card" key={deck.id}><h2 dir="auto">{deck.name}</h2><p>{own.length} flashcards</p><p className={due ? 'status-due' : 'status-not-due'}>{due} ready to review</p><div className="actions">
    <button onClick={() => onSelect(deck.id)}>Open deck</button>
    <button className="secondary-button" onClick={() => onEdit(deck.id)}>Edit</button>
    <button className="delete-button" onClick={() => { if (window.confirm('Delete this deck, all its flashcards and related unfinished session?'))
        onDelete(deck.id); }}>Delete</button></div></article>; })}</div>;
}
