# instructions for agent

## general instructions

The purpose of using an AI agent in this project is to help with development, find problems, and improve code quality. The agent should explain important decisions so that I can understand the code rather than just copy it.

## development rules

use React and typeScript throghout the project.
Keep the application completely client-side.
Do not introduce a backend nor an external database.
Keep the code simple and readable.
avoid unnecessary dependencies and complicated solutions.
follow the existing project structure and naming conventions.
reuse existing functions and components instead of duplicating code.
do not use any unnecessary type assertions or ts-ignore to hide typeScript errors.

## data modeling

I will define the main typeScript data models myself. the agent should review them, identify possible problems, and suggest improvements.

## app logic

the Leitner algorithm should be separated from react components. Functions responsible for review scheduling, flashcard processing and session management should be independntly testable.

The agent should make sure that review intervals are calculated using the new box number rather than the previous one.

## data storage

all persistent application data should be stored using localStorage.

The agent should validate stored data before using it. corrupted or incomplete data should not cause the application to crash.

invalid JSON imports must not change existing application data.

## important requirements

prevent duplicate answers during study sessions.
handle timers correctly when the browser tab becomes inactive.
preserve flashcard progress when editing cloze text.
do not modify the original flashcard list when applying search filters.
do not change Leitner progress during written exams.
disable Undo and Redo during timed study sessions.

## testing

every important feature should be tested before moving to the next stage.

the agent should help identify edge cases and explain the reasons behind errors. existing tests should not be changed simply to make incorrect implementations pass.

the project should pass typeScript checking, linting, automated tests and the production build.

## git workflow

changes should be implemented in small, understandable stages. Each commit should have a meaningful message that explains what was changed.

The agent should not make unnecessary changes to unrelated files.

## final responsibility

I am responsible for reading, understanding, reviewing and testing the code. sugestions from the agent should be checked before being accepted.