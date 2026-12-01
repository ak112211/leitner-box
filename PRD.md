# product requirements

## project overview

the goal of this project is to build a web application based on the leitner learning method. the application helps users memorize information using flashcards and review them at differrent time intervals depending on how well they remember the answers.

## technologies

The project will be developed using react, typeScript, vite and css. All information will be stored in the browser using LocalStorage. The application will work entirely on the cleint side and will not require a backend.

## main features

users should be able to create, edit, and delete decks.
each deck should contain its own flashcards.
users should be able to create, edit, and delete flashcards.
each flashcard should belong to one of five Leitner boxes.
correct answers should move cards to the next box, while incorrect answers should return them to the first box.
review intervals should be 1, 2, 4, 8, and 16 days.
a testing mode should use minutes instead of days.
users should be able to start a study session with cards that are ready for review.
unfinished study sessions should continue after refreshing the page.
a timed mode should give users 15 seconds to answer each card.
at the end of a session, users should see their results.
users should be able to search and filter flashcards.
decks and flashcards should be exportable and importable using JSON files.
users should be able to create fill-in-the-blank flashcards using double square brackets.
editing cloze flashcards should preserve the progress of unchanged cards.

## bonus features

the application should support undoing and redoing the last answer during normal study sessions. it should also provide a written exam where users type their anwsers and receive automatic feedback without changing their Leitner progress.

## user interface

the interface should be simple, understandable, and responsive. it should work properly on both desktop and mobile devices. The study page should mainly focus on the flashcard being reviewed.

## acceptance criteria

the project will be considered complete when all the required features work correctly, data remains available after refreshing the page, invalid input is handled properly, and the application can be built without TypeScript errors.

## out of scope

the project will not include a backend, user authentication nor an external database nor synchronization between different devices.