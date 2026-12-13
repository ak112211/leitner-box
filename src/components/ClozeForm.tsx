import { useState } from 'react';
import type { FormEvent } from 'react';
import { getClozeFaces } from '../utils/cloze';
interface Props {
    initialSource?: string;
    onSave: (source: string) => string | null;
    onCancel?: () => void;
}
export default function ClozeForm({ initialSource = '', onSave, onCancel }: Props) {
    const [source, setSource] = useState(initialSource);
    const [error, setError] = useState('');
    let preview: ReturnType<typeof getClozeFaces> = [];
    let previewError = '';
    if (source.trim())
        try {
            preview = getClozeFaces(source);
        }
        catch (e) {
            previewError = e instanceof Error ? e.message : 'Invalid text.';
        }
    function submit(e: FormEvent<HTMLFormElement>) { e.preventDefault(); const result = onSave(source); if (result) {
        setError(result);
        return;
    } setSource(''); setError(''); }
    return <form className="cloze-panel" onSubmit={submit}><h2>{onCancel ? 'Edit cloze cards' : 'Create cloze cards'}</h2><p>Put each hidden expression inside double square brackets.</p><label htmlFor="cloze-source">Cloze text</label><textarea id="cloze-source" dir="auto" value={source} onChange={e => { setSource(e.target.value); setError(''); }} placeholder="The capital of [[Iran]] is [[Tehran]]." required/>{previewError && <p role="alert">{previewError}</p>}{preview.length > 0 && <section><h3>Preview ({preview.length} cards)</h3>{preview.map(face => <article className="cloze-preview" key={face.blankIndex} dir="auto"><strong>Card {face.blankIndex + 1}</strong><p>{face.question}</p><p>Answer: {face.answer}</p></article>)}</section>}<div className="actions"><button type="submit" disabled={!preview.length}>{onCancel ? 'Save changes' : 'Create cloze cards'}</button>{onCancel && <button type="button" className="secondary-button" onClick={onCancel}>Cancel</button>}</div>{error && <p role="alert">{error}</p>}</form>;
}
