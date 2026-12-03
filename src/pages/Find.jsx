
import { useState, useEffect, useRef } from "react";
import toast from "react-hot-toast";
import QuizOption from "../components/QuizOption";
import BookCard from "../components/BookCard";
import { API_URL } from "../api";
import "./Find.css";

const steps = [
    {
        number: "01",
        title: "Tell Us Your Preferences",
        description: "Choose the genre, rating, and length you're looking for."
    },
    {
        number: "02",
        title: "Get Your Match",
        description: "We'll search the Dog-Eared collection for books that match your preferences."
    },
    {
        number: "03",
        title: "Start Reading",
        description: "Explore your recommendations and find your next favorite book."
    }
];

function Find() {
    const [books, setBooks] = useState([]);
    const [answers, setAnswers] = useState({});
    const [recommendations, setRecommendations] = useState([]);
    const [showResults, setShowResults] = useState(false);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const resultsRef = useRef(null);
    const quizRef = useRef(null);

    useEffect(() => {
        const controller = new AbortController();

        const getBooks = async () => {
            try {
                const response = await fetch(API_URL, {
                    signal: controller.signal
                });

                if (!response.ok) {
                    throw new Error("Could not load books.");
                }

                const data = await response.json();
                setBooks(data);
            } catch (err) {
                if (err.name !== "AbortError") {
                    console.error(err);
                    setError(
                        "Unable to load recommendations. Please try again later."
                    );
                }
            } finally {
                if (!controller.signal.aborted) {
                    setLoading(false);
                }
            }
        };

        getBooks();

        return () => controller.abort();
    }, []);

    useEffect(() => {
        if (showResults) {
            resultsRef.current?.scrollIntoView({
                behavior: "smooth",
                block: "start"
            });
        }
    }, [showResults]);

    const genres = [...new Set(
        books.map((book) => book.genre)
    )].sort();

    const questions = [
        {
            title: "1. What genre are you in the mood for?",
            choices: [...genres, "Surprise Me"]
        },
        {
            title: "2. What rating are you looking for?",
            choices: [
                "5 Stars",
                "4 Stars or Higher",
                "3 Stars or Higher",
                "No Preference"
            ]
        },
        {
            title: "3. How long of a book do you want?",
            choices: [
                "Under 300 Pages",
                "300-400 Pages",
                "Over 400 Pages",
                "No Preference"
            ]
        },
        {
            title: "4. How many recommendations would you like?",
            choices: [
                "One Book",
                "Three Books",
                "Five Books",
                "All Matches"
            ]
        }
    ];

    const selectAnswer = (questionIndex, choice) => {
        setAnswers((previous) => ({
            ...previous,
            [questionIndex]: choice
        }));

        setShowResults(false);
    };

    const handleFindBook = () => {
        if (Object.keys(answers).length < questions.length) {
            toast.error("Please answer all four questions.");
            return;
        }

        if (loading || error) {
            toast.error("Book recommendations are unavailable.");
            return;
        }

        const matchingBooks = books.filter((book) => {
            const matchesGenre =
                answers[0] === "Surprise Me" ||
                book.genre === answers[0];

            let matchesRating = true;

            if (answers[1] === "5 Stars") {
                matchesRating = book.rating === 5;
            } else if (answers[1] === "4 Stars or Higher") {
                matchesRating = book.rating >= 4;
            } else if (answers[1] === "3 Stars or Higher") {
                matchesRating = book.rating >= 3;
            }

            let matchesLength = true;

            if (answers[2] === "Under 300 Pages") {
                matchesLength = book.pages < 300;
            } else if (answers[2] === "300-400 Pages") {
                matchesLength =
                    book.pages >= 300 && book.pages <= 400;
            } else if (answers[2] === "Over 400 Pages") {
                matchesLength = book.pages > 400;
            }

            return (
                matchesGenre &&
                matchesRating &&
                matchesLength
            );
        });

        // Shuffle matching books to provide variety.
        const shuffledBooks = [...matchingBooks];

        for (let i = shuffledBooks.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));

            [shuffledBooks[i], shuffledBooks[j]] =
                [shuffledBooks[j], shuffledBooks[i]];
        }

        // Prioritize higher-rated books.
        shuffledBooks.sort((a, b) => b.rating - a.rating);

        const limits = {
            "One Book": 1,
            "Three Books": 3,
            "Five Books": 5,
            "All Matches": shuffledBooks.length
        };

        const results = shuffledBooks.slice(
            0,
            limits[answers[3]]
        );

        setRecommendations(results);
        setShowResults(true);

        if (results.length > 0) {
            toast.success("Your book recommendations are ready!");
        } else {
            toast.error("No books match those preferences.");
        }
    };

    const resetQuiz = () => {
        setAnswers({});
        setRecommendations([]);
        setShowResults(false);

        quizRef.current?.scrollIntoView({
            behavior: "smooth",
            block: "start"
        });
    };

    return (
        <main className="find-page">
            <h2 className="page-title">Find Your Next Read</h2>

            <p className="page-subtitle">
                Tell us what you're in the mood for and we'll help you
                narrow down your next read.
            </p>

            {loading && (
                <p role="status">
                    Loading the Dog-Eared collection...
                </p>
            )}

            {error && (
                <p className="find-error" role="alert">
                    {error}
                </p>
            )}

            {!loading && !error && (
                <section className="find-quiz" ref={quizRef}>
                    {questions.map((question, questionIndex) => (
                        <section
                            className="find-question"
                            key={question.title}
                        >
                            <h3>{question.title}</h3>

                            <div className="find-options">
                                {question.choices.map((choice) => (
                                    <QuizOption
                                        key={choice}
                                        label={choice}
                                        selected={
                                            answers[questionIndex] === choice
                                        }
                                        onSelect={() =>
                                            selectAnswer(questionIndex, choice)
                                        }
                                    />
                                ))}
                            </div>
                        </section>
                    ))}

                    <div className="find-quiz-button">
                        <button
                            type="button"
                            onClick={handleFindBook}
                        >
                            Find My Book →
                        </button>
                    </div>
                </section>
            )}

            {showResults && (
                <section
                    className="find-results"
                    ref={resultsRef}
                    aria-live="polite"
                >
                    <h2>
                        {recommendations.length === 1
                            ? "Your Next Favorite Read"
                            : "Your Book Recommendations"}
                    </h2>

                    {recommendations.length > 0 ? (
                        <>
                            <p>
                                Based on your reading preferences,
                                we found {recommendations.length}{" "}
                                {recommendations.length === 1
                                    ? "book"
                                    : "books"}{" "}
                                for you!
                            </p>

                            <div className="find-results-grid">
                                {recommendations.map((book) => (
                                    <BookCard
                                        key={book._id}
                                        title={book.title}
                                        author={book.author}
                                        genre={book.genre}
                                        image={book.img_name}
                                        rating={book.rating}
                                        browse={true}
                                        link={`/book/${book._id}`}
                                    />
                                ))}
                            </div>
                        </>
                    ) : (
                        <div className="find-no-results">
                            <h3>No Exact Matches</h3>

                            <p>
                                We couldn't find a book matching all
                                your preferences. Try choosing another
                                genre or a different book length.
                            </p>
                        </div>
                    )}

                    <button
                        className="retake-quiz"
                        type="button"
                        onClick={resetQuiz}
                    >
                        Retake Quiz →
                    </button>
                </section>
            )}

            <section className="find-how-it-works">
                <h2>How It Works</h2>

                <p>Finding your next read is as easy as 1, 2, 3.</p>

                <div className="find-steps">
                    {steps.map((step) => (
                        <section
                            className="find-step"
                            key={step.number}
                        >
                            <h2>{step.number}</h2>
                            <h3>{step.title}</h3>
                            <p>{step.description}</p>
                        </section>
                    ))}
                </div>
            </section>
        </main>
    );
}

export default Find;
