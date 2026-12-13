import { useState } from 'react';
import { useCardTimer } from '../hooks/useCardTimer';
import type { Flashcard, StudySession } from '../types';
interface Props {
    session: StudySession;
    cards: Flashcard[];
    onAnswer: (sessionId: string, cardId: string, correct: boolean, timedOut?: boolean) => void;
    onFinish: (sessionId: string) => void;
    onUndo: () => void;
    onRedo: () => void;
    canUndo: boolean;
    canRedo: boolean;
}
function StudyCard({ card, timedMode, onAnswer }: {
    card: Flashcard;
    timedMode: boolean;
    onAnswer: (correct: boolean, timedOut: boolean) => void;
}) {
    const [showAnswer, setShowAnswer] = useState(false);
    const { remaining, isWarning, submit } = useCardTimer(timedMode, onAnswer);
    return <section className="study-card">{timedMode && <div className={isWarning ? 'card-timer timer-warning' : 'card-timer'}><p>Time remaining</p><strong>{remaining}s</strong><progress aria-label="Time remaining" value={remaining} max={15}/>{isWarning && <p>Time is running out!</p>}</div>}<p className="eyebrow">BOX {card.box}</p><h2 dir="auto">{card.question}</h2>{showAnswer ? <><hr /><p className="eyebrow">ANSWER</p><p className="answer-text" dir="auto">{card.answer}</p><div className="study-actions"><button className="incorrect-button" onClick={() => submit(false)}>I didn't know</button><button className="correct-button" onClick={() => submit(true)}>I knew it</button></div></> : <button onClick={() => setShowAnswer(true)}>Show answer</button>}</section>;
}
export default function StudyPage({ session, cards, onAnswer, onFinish, onUndo, onRedo, canUndo, canRedo }: Props) {
    const current = cards.find(c => c.id === session.cardIds[session.currentIndex]);
    if (!current)
        return <main><p role="alert">The current card could not be found.</p><button onClick={() => onFinish(session.id)}>End session</button></main>;
    return <main className="study-page"><p className="eyebrow">{session.timedMode ? 'TIMED MODE · 15 SECONDS PER CARD' : 'REVIEW SESSION'}</p><h1>Study session</h1><p>Card {session.currentIndex + 1} of {session.cardIds.length}</p><progress aria-label="Study progress" value={session.currentIndex} max={session.cardIds.length}/><div className="study-stats"><p className="success-text">Correct: {session.correctCount}</p><p className="danger-text">Incorrect: {session.incorrectCount}</p>{session.timedMode && <p>Timeouts: {session.timeoutCount}</p>}</div><StudyCard key={`${session.id}:${current.id}`} card={current} timedMode={session.timedMode} onAnswer={(correct, timedOut) => onAnswer(session.id, current.id, correct, timedOut)}/>{!session.timedMode && <div className="history-actions"><button className="secondary-button" disabled={!canUndo} onClick={onUndo}>↶ Undo</button><button className="secondary-button" disabled={!canRedo} onClick={onRedo}>↷ Redo</button></div>}<button className="secondary-button" onClick={() => { if (window.confirm('End this study session?'))
        onFinish(session.id); }}>End session</button></main>;
}
