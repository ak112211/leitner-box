import type { Flashcard, ExamQuestion, ExamAnswer } from '../types/index.js';
export function createExamQuestions(cards: Flashcard[]): ExamQuestion[] {
    return cards.map(c => ({ id: c.id, question: c.question, answer: c.answer }));
}
export function gradeWrittenAnswer(question: ExamQuestion, userAnswer: string): ExamAnswer {
    return { cardId: question.id, question: question.question, userAnswer, correctAnswer: question.answer, correct: userAnswer.trim() === question.answer.trim() };
}
export function getWrittenExamResult(answers: ExamAnswer[]) {
    const mistakes = answers.filter(a => !a.correct);
    const correctCount = answers.length - mistakes.length;
    return { totalQuestions: answers.length, correctCount, incorrectCount: mistakes.length, successRate: answers.length ? Math.round(correctCount / answers.length * 100) : 0, mistakes };
}
