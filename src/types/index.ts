// Reference model from the walkthrough. The assignment asks you to write and review your own types.
export type BoxNumber = 1 | 2 | 3 | 4 | 5;
export interface Deck {
    id: string;
    name: string;
}
export interface ClozeInfo {
    groupId: string;
    source: string;
    blankIndex: number;
}
export interface Flashcard {
    id: string;
    deckId: string;
    question: string;
    answer: string;
    box: BoxNumber;
    nextReviewAt: number;
    cloze?: ClozeInfo;
}
export interface Settings {
    testMode: boolean;
    timedMode: boolean;
}
export interface StudySession {
    id: string;
    deckId: string;
    cardIds: string[];
    currentIndex: number;
    correctCount: number;
    incorrectCount: number;
    changedBoxCount: number;
    timeoutCount: number;
    startedAt: number;
    timedMode: boolean;
}
export interface AppState {
    decks: Deck[];
    cards: Flashcard[];
    session: StudySession | null;
    settings: Settings;
}
export interface ExamQuestion {
    id: string;
    question: string;
    answer: string;
}
export interface ExamAnswer {
    cardId: string;
    question: string;
    userAnswer: string;
    correctAnswer: string;
    correct: boolean;
}
