import { useState } from 'react';
import type { ChangeEvent } from 'react';
import { exportData, parseImport } from '../utils/transfer';
import type { DeckCardData } from '../utils/transfer';
interface Props {
    data: DeckCardData;
    onImport: (data: DeckCardData) => string | null;
}
export default function ImportExport({ data, onImport }: Props) {
    const [error, setError] = useState('');
    const [message, setMessage] = useState('');
    const [loading, setLoading] = useState(false);
    const [pending, setPending] = useState<DeckCardData | null>(null);
    function handleExport() { setError(''); setMessage(''); try {
        exportData(data);
        setMessage('JSON export requested.');
    }
    catch {
        setError('Could not export data.');
    } }
    async function handleFile(e: ChangeEvent<HTMLInputElement>) { const file = e.target.files?.[0]; e.target.value = ''; if (!file)
        return; setError(''); setMessage(''); setPending(null); setLoading(true); try {
        setPending(parseImport(await file.text()));
    }
    catch (error) {
        setError(error instanceof Error ? error.message : 'Could not read the file.');
    }
    finally {
        setLoading(false);
    } }
    function handleImport() { if (!pending || !window.confirm('Replace all existing decks and flashcards?'))
        return; const result = onImport(pending); if (result) {
        setError(result);
        return;
    } setPending(null); setError(''); setMessage('Data imported successfully.'); }
    return <section className="transfer-panel"><h2>Import and export</h2><p>Download a backup or restore decks and flashcards from JSON.</p><div className="transfer-actions"><button onClick={handleExport}>Export JSON</button><label htmlFor="import-json">Import JSON</label><input id="import-json" type="file" accept=".json,application/json" disabled={loading} onChange={handleFile}/></div>{loading && <p role="status">Reading file…</p>}{pending && <div className="import-preview"><h3>Import preview</h3><p>{pending.decks.length} decks · {pending.cards.length} cards</p><p>This replaces your existing deck and card data.</p><div className="actions"><button onClick={handleImport}>Confirm import</button><button className="secondary-button" onClick={() => setPending(null)}>Cancel</button></div></div>}{error && <p role="alert">{error}</p>}{message && <p role="status">{message}</p>}</section>;
}
