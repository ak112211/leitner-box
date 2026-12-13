import type { Flashcard } from '../types/index.js';
type ClozePart = {
    kind: 'text' | 'blank';
    text: string;
};
export function parseCloze(source: string): ClozePart[] {
    const parts: ClozePart[] = [];
    let blank: string | null = null;
    for (const token of source.split(/(\[\[|\]\])/)) {
        if (token === '[[') {
            if (blank !== null)
                throw new Error('Nested cloze brackets are not allowed.');
            blank = '';
        }
        else if (token === ']]') {
            if (blank === null)
                throw new Error('Unexpected closing brackets.');
            if (!blank.trim())
                throw new Error('A cloze blank cannot be empty.');
            parts.push({ kind: 'blank', text: blank });
            blank = null;
        }
        else if (blank !== null)
            blank += token;
        else if (token)
            parts.push({ kind: 'text', text: token });
    }
    if (blank !== null)
        throw new Error('A cloze blank is not closed.');
    if (!parts.some(p => p.kind === 'blank'))
        throw new Error('Add at least one blank using [[text]].');
    return parts;
}
export function getClozeFaces(source: string) {
    const parts = parseCloze(source);
    const answer = parts.map(p => p.text).join('');
    return parts.flatMap((p, i) => p.kind === 'blank' ? [i] : []).map((partIndex, blankIndex) => ({
        blankIndex, blankText: parts[partIndex].text.trim(), left: parts[partIndex - 1]?.text ?? '', right: parts[partIndex + 1]?.text ?? '',
        question: parts.map((p, i) => i === partIndex ? '[...]' : p.text).join(''), answer
    }));
}
export function reconcileCloze(source: string, deckId: string, groupId: string, previousCards: Flashcard[], now: number, makeId: () => string): Flashcard[] {
    const faces = getClozeFaces(source);
    const oldSource = previousCards[0]?.cloze?.source;
    const oldFaces = oldSource ? getClozeFaces(oldSource) : [];
    const candidates = [...previousCards].sort((a, b) => (a.cloze?.blankIndex ?? 0) - (b.cloze?.blankIndex ?? 0)).flatMap(card => {
        const index = card.cloze?.blankIndex;
        const face = index === undefined ? undefined : oldFaces[index];
        return face ? [{ card, face }] : [];
    });
    const used = new Set<string>();
    const matches = new Map<number, Flashcard>();
    // Match exact text + context first, then text in occurrence order.
    for (const exact of [true, false]) {
        for (const face of faces) {
            if (matches.has(face.blankIndex))
                continue;
            const match = candidates.find(c => !used.has(c.card.id) && c.face.blankText === face.blankText && (!exact || (c.face.left === face.left && c.face.right === face.right)));
            if (match) {
                used.add(match.card.id);
                matches.set(face.blankIndex, match.card);
            }
        }
    }
    return faces.map(face => {
        const previous = matches.get(face.blankIndex);
        return { id: previous?.id ?? makeId(), deckId, question: face.question, answer: face.answer, box: previous?.box ?? 1, nextReviewAt: previous?.nextReviewAt ?? now, cloze: { groupId, source, blankIndex: face.blankIndex } };
    });
}
export function deleteClozeCard(cards: Flashcard[], id: string): Flashcard[] {
    const target = cards.find(c => c.id === id);
    if (!target?.cloze)
        return cards.filter(c => c.id !== id);
    const { groupId, source, blankIndex } = target.cloze;
    const siblings = cards.filter(c => c.cloze?.groupId === groupId && c.id !== id).sort((a, b) => (a.cloze?.blankIndex ?? 0) - (b.cloze?.blankIndex ?? 0));
    const unrelated = cards.filter(c => c.cloze?.groupId !== groupId);
    if (!siblings.length)
        return unrelated;
    let index = 0;
    const updatedSource = parseCloze(source).map(p => p.kind === 'text' ? p.text : index++ === blankIndex ? p.text : `[[${p.text}]]`).join('');
    const faces = getClozeFaces(updatedSource);
    if (faces.length !== siblings.length)
        throw new Error('Cannot remove this blank safely. Edit its source instead.');
    return [...unrelated, ...siblings.map((card, i) => ({ ...card, question: faces[i].question, answer: faces[i].answer, cloze: { groupId, source: updatedSource, blankIndex: i } }))];
}
