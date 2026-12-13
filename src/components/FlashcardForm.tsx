import { useState } from 'react';
import type { FormEvent } from 'react';
import type { Flashcard } from '../types';
interface Props {
    initialCard?: Flashcard;
    onSave: (question: string, answer: string) => string | null;
    onCancel?: () => void;
}
export default function FlashcardForm({ initialCard, onSave, onCancel }: Props) {
    const [question, setQuestion] = useState(initialCard?.question ?? '');
    const [answer, setAnswer] = useState(initialCard?.answer ?? '');
    const [error, setError] = useState('');
    function submit(e: FormEvent<HTMLFormElement>) { e.preventDefault(); const result = onSave(question, answer); if (result) {
        setError(result);
        return;
    } setQuestion(''); setAnswer(''); setError(''); }
    return <form onSubmit={submit}><h2>{initialCard ? 'Edit flashcard' : 'Create normal flashcard'}</h2><label htmlFor="question">Question</label><textarea id="question" dir="auto" value={question} onChange={e => setQuestion(e.target.value)} required/><label htmlFor="answer">Answer</label><textarea id="answer" dir="auto" value={answer} onChange={e => setAnswer(e.target.value)} required/><div className="actions"><button type="submit">{initialCard ? 'Save changes' : 'Add flashcard'}</button>{onCancel && <button type="button" className="secondary-button" onClick={onCancel}>Cancel</button>}</div>{error && <p role="alert">{error}</p>}</form>;
}
