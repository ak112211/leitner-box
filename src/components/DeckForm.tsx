import { useState } from 'react';
import type { FormEvent } from 'react';
interface Props {
    initialName?: string;
    onSave: (name: string) => string | null;
    onCancel?: () => void;
}
export default function DeckForm({ initialName = '', onSave, onCancel }: Props) {
    const [name, setName] = useState(initialName);
    const [error, setError] = useState('');
    function submit(e: FormEvent<HTMLFormElement>) { e.preventDefault(); const result = onSave(name); if (result) {
        setError(result);
        return;
    } setName(''); setError(''); }
    return <form onSubmit={submit}><label htmlFor="deck-name">{onCancel ? 'Rename deck' : 'New deck name'}</label><input id="deck-name" value={name} onChange={e => { setName(e.target.value); setError(''); }} placeholder="e.g. English vocabulary" required/><div className="actions"><button type="submit">{onCancel ? 'Save changes' : 'Create deck'}</button>{onCancel && <button type="button" className="secondary-button" onClick={onCancel}>Cancel</button>}</div>{error && <p role="alert">{error}</p>}</form>;
}
