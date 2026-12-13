import type { getWrittenExamResult } from '../utils/writtenExam';
export default function WrittenExamResults({ deckName, result, onBack }: {
    deckName: string;
    result: ReturnType<typeof getWrittenExamResult>;
    onBack: () => void;
}) {
    return <main className="results-page"><h1>Written exam complete</h1><p dir="auto">{deckName}</p><div className="success-rate"><h2>{result.successRate}%</h2><p>Success rate</p></div><div className="results-grid"><article><h3>Total questions</h3><p>{result.totalQuestions}</p></article><article><h3>Correct answers</h3><p className="success-text">{result.correctCount}</p></article><article><h3>Incorrect answers</h3><p className="danger-text">{result.incorrectCount}</p></article></div><section className="exam-mistakes"><h2>Review your mistakes</h2>{!result.mistakes.length ? <p>All your answers were correct!</p> : result.mistakes.map(m => <article className="mistake-card" key={m.cardId}><h3 dir="auto">{m.question}</h3><p>Your answer:</p><p className="danger-text" dir="auto">{m.userAnswer || '(Empty answer)'}</p><p>Correct answer:</p><p className="success-text" dir="auto">{m.correctAnswer}</p></article>)}</section><p className="exam-note">Flashcard boxes and review dates are unchanged.</p><button onClick={onBack}>Back to deck</button></main>;
}
