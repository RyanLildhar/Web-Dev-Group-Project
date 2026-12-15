import { useEffect, useState } from 'react';
import { fetchQuizQuestion } from '../../api/quizApi';

const TOTAL_QUESTIONS = 10;
function emptyQuiz() {
    return Array(TOTAL_QUESTIONS).fill(null);
}

function sameAnswer(first, second) {
    return String(first) === String(second);
}

function isCorrect(question) {
    return question?.submitted &&
        sameAnswer(question.selectedValue, question.correctValue);
}

export default function QuizPage() {
    const [questions, setQuestions] = useState(emptyQuiz);
    const [currentIndex, setCurrentIndex] = useState(0);
    const [finished, setFinished] = useState(false);
    const [error, setError] = useState(null);
    const [retryCount, setRetryCount] = useState(0);
    const currentQuestion = questions[currentIndex];
    const answeredCount = questions.filter(question => question?.submitted).length;
    const skippedCount = questions.filter(
        question => question?.skipped && !question.submitted
    ).length;
    const score = questions.filter(isCorrect).length;

    // request a question only when its position isnt loaded
    useEffect(() => {
        if (finished || currentQuestion) return;
        const controller = new AbortController();
        fetchQuizQuestion(controller.signal)
            .then(quizData => {
                if (controller.signal.aborted) return;
                if (
                    !quizData.question ||
                    !quizData.options?.length ||
                    !quizData.options.some(option =>
                        sameAnswer(option.value, quizData.correctValue)
                    )
                ) {
                    throw new Error('The API returned an incomplete question');
                }

                setQuestions(previous => {
                    if (previous[currentIndex]) return previous;

                    const updated = [...previous];
                    updated[currentIndex] = {
                        ...quizData,
                        selectedValue: null,
                        submitted: false,
                        skipped: false,
                        hintVisible: false,
                    };
                    return updated;
                });
            })
            .catch(err => {
                if (controller.signal.aborted || err.name === 'AbortError') return;

                setError(err.message || 'Failed to load question.');
            });

        return () => controller.abort();
    }, [currentIndex, currentQuestion, finished, retryCount]);
    function selectAnswer(value) {
        setQuestions(previous => previous.map((question, index) =>
            index === currentIndex && question && !question.submitted
                ? { ...question, selectedValue: value }
                : question
        ));
    }

    function toggleHint() {
        setQuestions(previous => previous.map((question, index) =>
            index === currentIndex && question
                ? { ...question, hintVisible: !question.hintVisible }
                : question
        ));
    }

    function submitAnswer(event) {
        event.preventDefault();

        if (!currentQuestion || currentQuestion.submitted ||
            currentQuestion.selectedValue === null ||
            currentQuestion.selectedValue === undefined) {
            return;
        }

        setQuestions(previous => previous.map((question, index) =>
            index === currentIndex && question
                ? { ...question, submitted: true, skipped: false }
                : question
        ));
    }

    function goPrevious() {
        if (currentIndex === 0) return;

        setError(null);
        setCurrentIndex(previous => Math.max(0, previous - 1));
    }

    function advanceQuestion() {
        if (currentIndex === TOTAL_QUESTIONS - 1) {
            setFinished(true);
        } else {
            setError(null);
            setCurrentIndex(previous => Math.min(TOTAL_QUESTIONS - 1, previous + 1));
        }
    }

    function goNext() {
        if (!currentQuestion?.submitted && !currentQuestion?.skipped) return;

        advanceQuestion();
    }

    function skipQuestion() {
        if (!currentQuestion || currentQuestion.submitted || currentQuestion.skipped) {
            return;
        }

        setQuestions(previous => previous.map((question, index) =>
            index === currentIndex && question
                ? { ...question, skipped: true }
                : question
        ));

        advanceQuestion();
    }

    function retryQuestion() {
        setError(null);
        setRetryCount(previous => previous + 1);
    }

    function restartQuiz() {
        setQuestions(emptyQuiz());
        setCurrentIndex(0);
        setFinished(false);
        setError(null);
        setRetryCount(previous => previous + 1);
    }

    function reviewAnswers() {
        setCurrentIndex(0);
        setError(null);
        setFinished(false);
    }

    const actionsStyle = {
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: '12px',
        marginTop: '20px',
    };

    if (finished) {
        return (
            <section className="detail-view">
                <h1>Quiz Results</h1>

                <div className="detail-quiz-wrapper">
                    <section className="element-quiz">
                        <h2>{score} / {TOTAL_QUESTIONS}</h2>
                        <p>Score: {Math.round(score / TOTAL_QUESTIONS * 100)}%</p>
                        <p>Correct: {score}</p>
                        <p>Incorrect: {answeredCount - score}</p>
                        <p>Skipped: {skippedCount}</p>

                        <div style={actionsStyle}>
                            <button type="button" onClick={reviewAnswers}>
                                Review Answers
                            </button>
                            <button type="button" onClick={restartQuiz}>
                                Restart Quiz
                            </button>
                        </div>
                    </section>
                </div>
            </section>
        );
    }

    const correctOption = currentQuestion?.options.find(option =>
        sameAnswer(option.value, currentQuestion.correctValue)
    );

    return (
        <section className="detail-view">
            <h1>Periodic Table Quiz</h1>

            <div style={actionsStyle}>
                <strong>Question {currentIndex + 1} of {TOTAL_QUESTIONS}</strong>
                <strong aria-live="polite">
                    Score: {score} / {TOTAL_QUESTIONS}
                </strong>
            </div>

            <progress
                value={answeredCount + skippedCount}
                max={TOTAL_QUESTIONS}
                aria-label="Questions answered or skipped"
                style={{ width: '100%', margin: '12px 0' }}
            />

            <div className="detail-quiz-wrapper">
                <section className="element-quiz">
                    {error ? (
                        <div role="alert">
                            <p>Could not load question: {error}</p>
                            <button type="button" onClick={retryQuestion}>
                                Try Again
                            </button>
                        </div>
                    ) : !currentQuestion ? (
                        <p role="status">Loading question...</p>
                    ) : (
                        <form onSubmit={submitAnswer}>
                            <h2>{currentQuestion.question}</h2>

                            {currentQuestion.skipped && !currentQuestion.submitted && (
                                <p role="status">Skipped. You can still answer this question.</p>
                            )}

                            {currentQuestion.clues?.length > 0 && (
                                <div style={{ margin: '12px 0' }}>
                                    <button
                                        type="button"
                                        aria-expanded={currentQuestion.hintVisible}
                                        onClick={toggleHint}
                                    >
                                        {currentQuestion.hintVisible ? 'Hide Hint' : 'Show Hint'}
                                    </button>

                                    {currentQuestion.hintVisible && (
                                        <ul className="quiz-clues">
                                            {currentQuestion.clues.map((clue, index) => (
                                                <li key={index}>{clue}</li>
                                            ))}
                                        </ul>
                                    )}
                                </div>
                            )}

                            <div className="quiz-options">
                                {currentQuestion.options.map(option => (
                                    <label key={option.id}>
                                        <input
                                            type="radio"
                                            name={`quiz-${currentIndex}`}
                                            checked={
                                                currentQuestion.selectedValue !== null &&
                                                sameAnswer(currentQuestion.selectedValue, option.value)
                                            }
                                            onChange={() => selectAnswer(option.value)}
                                            disabled={currentQuestion.submitted}
                                        />
                                        {option.label}
                                    </label>
                                ))}
                            </div>

                            <button
                                type="submit"
                                disabled={
                                    currentQuestion.submitted ||
                                    currentQuestion.selectedValue === null ||
                                    currentQuestion.selectedValue === undefined
                                }
                            >
                                Submit Answer
                            </button>

                            {currentQuestion.submitted && (
                                <p role="status">
                                    {isCorrect(currentQuestion)
                                        ? 'Correct!'
                                        : `Incorrect. The correct answer is ${correctOption?.label ?? currentQuestion.correctValue}.`}
                                </p>
                            )}
                        </form>
                    )}
                </section>
            </div>

            <div style={{
                ...actionsStyle,
                display: 'grid',
                gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
            }}>
                <button
                    type="button"
                    disabled={currentIndex === 0}
                    onClick={goPrevious}
                >
                    Previous Question
                </button>

                <button
                    type="button"
                    disabled={
                        !currentQuestion ||
                        currentQuestion.submitted ||
                        currentQuestion.skipped
                    }
                    onClick={skipQuestion}
                >
                    Skip Question
                </button>

                <button
                    type="button"
                    disabled={!currentQuestion?.submitted && !currentQuestion?.skipped}
                    onClick={goNext}
                >
                    {currentIndex === TOTAL_QUESTIONS - 1
                        ? 'Finish Quiz'
                        : 'Next Question'}
                </button>
            </div>

            <div style={{ marginTop: '16px', textAlign: 'center' }}>
                <button type="button" onClick={restartQuiz}>
                    Restart Quiz
                </button>
            </div>
        </section>
    );
}
