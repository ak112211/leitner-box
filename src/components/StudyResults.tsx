import type { getSessionResult } from '../utils/study';
export default function StudyResults({ result, onBack }: {
    result: ReturnType<typeof getSessionResult>;
    onBack: () => void;
}) {
    const seconds = Math.floor(result.durationMs / 1000);
    const stats = [['Reviewed cards', `${result.reviewedCount} / ${result.totalCards}`], ['Correct answers', result.correctCount], ['Incorrect answers', result.incorrectCount], ['Changed boxes', result.changedBoxCount], ['Duration', `${Math.floor(seconds / 60)}m ${seconds % 60}s`]];
    if (result.timedMode)
        stats.push(['Timed-out cards', result.timeoutCount]);
    return <main className="results-page"><p className="eyebrow">REVIEW SUMMARY</p><h1>Session complete</h1><div className="success-rate"><h2>{result.successRate}%</h2><p>Success rate</p></div><div className="results-grid">{stats.map(([name, value]) => <article key={name}><h3>{name}</h3><p>{value}</p></article>)}</div><button onClick={onBack}>Back to deck</button></main>;
}
