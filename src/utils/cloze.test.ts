import type { Flashcard } from '../types/index.js';
import { getClozeFaces, reconcileCloze, deleteClozeCard } from './cloze.js';
import { equal, expect, rejects } from './testHelpers.js';
let counter = 0;
const id = () => `card-${++counter}`;
const source = 'The capital of [[Iran]] is [[Tehran]].';
const cards = reconcileCloze(source, 'deck-1', 'group-1', [], 1000, id);
equal(cards.length, 2, 'Card count');
equal(cards[0].question, 'The capital of [...] is Tehran.', 'First question');
expect(cards.every(c => c.box === 1), 'New cards in box 1');
const reviewed: Flashcard[] = cards.map((c, i) => ({ ...c, box: i === 0 ? 3 : 5, nextReviewAt: 5000 + i }));
const edited = reconcileCloze('The capital of [[Iran]] is [[Tehran]], in [[Asia]].', 'deck-1', 'group-1', reviewed, 2000, id);
equal(edited.length, 3, 'Added blank');
for (let i = 0; i < 2; i++) {
    equal(edited[i].id, reviewed[i].id, 'Preserved ID');
    equal(edited[i].box, reviewed[i].box, 'Preserved box');
    equal(edited[i].nextReviewAt, reviewed[i].nextReviewAt, 'Preserved date');
}
equal(edited[2].box, 1, 'New box');
equal(edited[2].nextReviewAt, 2000, 'New review date');
const remaining = deleteClozeCard(edited, edited[0].id);
equal(remaining.length, 2, 'Deleted only selected blank');
equal(remaining[0].id, edited[1].id, 'Preserved sibling ID');
equal(remaining[0].nextReviewAt, 5001, 'Preserved sibling date');
const reordered = reconcileCloze('[[Tehran]] is the capital of [[Iran]].', 'deck-1', 'group-1', reviewed, 3000, id);
equal(reordered[0].id, reviewed[1].id, 'Reordered blank retains ID');
for (const invalid of ['No blanks', '[[', ']]', '[[]]', '[[   ]]', '[[one [[two]]]]'])
    rejects(() => getClozeFaces(invalid), `Accepted invalid cloze: ${invalid}`);
equal(getClozeFaces('پایتخت ایران [[تهران]] است.')[0].question, 'پایتخت ایران [...] است.', 'Persian cloze');
console.log('All cloze tests passed.');
