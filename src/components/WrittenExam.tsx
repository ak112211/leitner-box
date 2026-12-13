import { useState } from 'react';
import type { FormEvent } from 'react';
import type { Flashcard, ExamAnswer } from '../types';
import { createExamQuestions, gradeWrittenAnswer, getWrittenExamResult } from '../utils/writtenExam';
import WrittenExamResults from './WrittenExamResults';
import EmptyState from './EmptyState';
interface Props {
    deckName: string;
    cards: Flashcard[];
    onBack: () => void;
}
interface Progress {
    index: number;
    phase: 'question' | 'feedback' | 'finished';
    answers: ExamAnswer[];
}
export default function WrittenExam({ deckName, cards, onBack }: Props) {
    const [questions] = useState(() => createExamQuestions(cards));
    const [draft, setDraft] = useState('');
    const [progress, setProgress] = useState<Progress>({ index: 0, phase: 'question', answers: [] });
    const { index, phase, answers } = progress;
    const current = questions[index];
    const feedback = answers[index];
    function submit(e: FormEvent<HTMLFormElement>) { e.preventDefault(); if (phase !== 'question' || !current)
        return; const graded = gradeWrittenAnswer(current, draft); setProgress(prev => prev.phase !== 'question' || prev.index !== index ? prev : { ...prev, phase: 'feedback', answers: [...prev.answers, graded] }); }
    function next() { setProgress(prev => { if (prev.phase !== 'feedback' || prev.index !== index)
        return prev; const i = prev.index + 1; return { ...prev, index: i, phase: i >= questions.length ? 'finished' : 'question' }; }); setDraft(''); }
    if (!questions.length)
        return <main><EmptyState title="No flashcards available" description="Add flashcards before starting an exam."/><button onClick={onBack}>Back to deck</button></main>;
    if (phase === 'finished')
        return <WrittenExamResults deckName={deckName} result={getWrittenExamResult(answers)} onBack={onBack}/>;
    if (!current)
        return <main><p role="alert">Exam question not found.</p><button onClick={onBack}>Back to deck</button></main>;
    return <main className="written-exam-page"><h1>Written exam</h1><p dir="auto">{deckName}</p><p className="exam-note">Your Leitner progress will not change.</p><p>Question {index + 1} of {questions.length}</p><progress aria-label="Exam progress" value={answers.length} max={questions.length}/><section className="exam-question"><h2 dir="auto">{current.question}</h2></section><form onSubmit={submit}><label htmlFor="written-answer">Your answer</label><textarea id="written-answer" dir="auto" value={draft} disabled={phase === 'feedback'} onChange={e => setDraft(e.target.value)} placeholder="Type your answer here..."/>{phase === 'question' && <button type="submit">Submit answer</button>}</form>{phase === 'feedback' && feedback && <section role="status" className={`exam-feedback ${feedback.correct ? 'exam-correct' : 'exam-incorrect'}`}><h3>{feedback.correct ? 'Correct!' : 'Incorrect'}</h3><p>Correct answer:</p><strong dir="auto">{feedback.correctAnswer}</strong></section>}<div className="actions">{phase === 'feedback' && <button onClick={next}>{index === questions.length - 1 ? 'View results' : 'Next question'}</button>}<button className="secondary-button" onClick={() => { if (window.confirm('Leave this written exam?'))
        onBack(); }}>Cancel exam</button></div></main>;
}
