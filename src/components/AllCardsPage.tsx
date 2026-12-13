import { useState } from 'react';
import type { Deck, Flashcard } from '../types';
import { filterCards } from '../utils/search';
import type { ReviewFilter } from '../utils/search';
import { isDue } from '../utils/leitner';
import Navigation from './Navigation';
import type { NavigationPage } from './Navigation';
import EmptyState from './EmptyState';
interface Props {
    decks: Deck[];
    cards: Flashcard[];
    now: number;
    onNavigate: (page: NavigationPage) => void;
}
export default function AllCardsPage({ decks, cards, now, onNavigate }: Props) {
    const [search, setSearch] = useState('');
    const [filter, setFilter] = useState<ReviewFilter>('all');
    const visible = filterCards(cards, search, filter, now);
    return <main><Navigation currentPage="all-cards" onNavigate={onNavigate}/><h2>All Cards</h2><section className="search-controls"><label htmlFor="card-search">Search questions or answers</label><input id="card-search" type="search" value={search} onChange={e => setSearch(e.target.value)} placeholder="Search flashcards..."/><label htmlFor="review-filter">Review status</label><select id="review-filter" value={filter} onChange={e => { const value = e.target.value; if (value === 'all' || value === 'due' || value === 'not-due')
        setFilter(value); }}><option value="all">All cards</option><option value="due">Due cards</option><option value="not-due">Not due</option></select><button className="secondary-button" onClick={() => { setSearch(''); setFilter('all'); }}>Clear filters</button></section><p role="status">Showing {visible.length} of {cards.length} cards</p>{!visible.length ? <EmptyState title={cards.length ? 'No matches' : 'No cards yet'} description={cards.length ? 'Try changing your search or filter.' : 'Create a deck and add flashcards.'}/> : <div className="flashcard-list">{visible.map(c => <article className="flashcard" key={c.id}><p className="eyebrow">{decks.find(d => d.id === c.deckId)?.name ?? 'Unknown deck'} · Box {c.box}</p><h3 dir="auto">{c.question}</h3><p dir="auto">{c.answer}</p><p className={isDue(c, now) ? 'status-due' : 'status-not-due'}>{isDue(c, now) ? 'Due' : 'Not due'}</p><p className="muted">Next review: {new Date(c.nextReviewAt).toLocaleString()}</p></article>)}</div>}</main>;
}
