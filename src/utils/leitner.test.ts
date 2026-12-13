import type { BoxNumber } from '../types/index.js';
import { getNextBox, getReviewInterval, reviewCard, getDueCards, getNextReviewAt } from './leitner.js';
import { equal, sampleCard } from './testHelpers.js';
const cases: [
    BoxNumber,
    BoxNumber,
    number
][] = [[1, 2, 2], [2, 3, 4], [3, 4, 8], [4, 5, 16], [5, 5, 16]];
const now = 1000;
for (const [box, next, interval] of cases) {
    const card = { ...sampleCard(), box };
    equal(getNextBox(box, true), next, 'Correct transition');
    equal(getNextBox(box, false), 1, 'Incorrect transition');
    for (const testMode of [true, false]) {
        const unit = testMode ? 60000 : 86400000;
        equal(getReviewInterval(next, testMode), interval * unit, 'Interval');
        const correct = reviewCard(card, true, testMode, now), wrong = reviewCard(card, false, testMode, now);
        equal(correct.box, next, 'Correct box');
        equal(correct.nextReviewAt, now + interval * unit, 'Correct next review');
        equal(wrong.box, 1, 'Wrong box');
        equal(wrong.nextReviewAt, now + unit, 'Wrong next review');
    }
    equal(card.box, box, 'Original box unchanged');
    equal(card.nextReviewAt, now, 'Original date unchanged');
}
const cards = [{ ...sampleCard('later'), nextReviewAt: 1100 }, sampleCard('middle'), { ...sampleCard('old'), nextReviewAt: 500 }, sampleCard('foreign', 'other')];
equal(getDueCards(cards, 'deck-1', 1000).map(c => c.id).join(','), 'old,middle', 'Due cards ordered and filtered');
equal(getNextReviewAt(cards, 'deck-1'), 500, 'Nearest review');
console.log('All Leitner tests passed.');
