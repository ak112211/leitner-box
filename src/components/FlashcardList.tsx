import type { Flashcard } from '../types';
import EmptyState from './EmptyState';
interface Props {
    cards: Flashcard[];
    onEdit: (id: string) => void;
    onDelete: (id: string) => void;
}
export default function FlashcardList({ cards, onEdit, onDelete }: Props) {
    if (!cards.length)
        return <EmptyState title="No flashcards yet" description="Create a normal or cloze flashcard."/>;
    return <div className="flashcard-list">{cards.map(c => <article className="flashcard" key={c.id}><p className="eyebrow">{c.cloze ? 'Cloze' : 'Normal'} · Box {c.box}</p><h3 dir="auto">{c.question}</h3><p dir="auto">{c.answer}</p><p className="muted">Next review: {new Date(c.nextReviewAt).toLocaleString()}</p><div className="actions"><button className="secondary-button" onClick={() => onEdit(c.id)}>{c.cloze ? 'Edit source' : 'Edit'}</button><button className="delete-button" onClick={() => { if (window.confirm(c.cloze ? 'Remove this blank from its cloze source?' : 'Delete this flashcard?'))
        onDelete(c.id); }}>Delete</button></div></article>)}</div>;
}
