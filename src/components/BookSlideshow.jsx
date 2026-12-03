
import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { API_URL, getBookImage } from "../api";
import "./BookSlideshow.css";

const featuredIds = [1, 2, 4, 10];

function BookSlideshow() {
    const [books, setBooks] = useState([]);
    const [current, setCurrent] = useState(0);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [failedImages, setFailedImages] = useState({});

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

                const selectedBooks = featuredIds
                    .map((id) =>
                        data.find((book) => book._id === id)
                    )
                    .filter(Boolean);

                setBooks(selectedBooks);
                setCurrent(0);
            } catch (err) {
                if (err.name !== "AbortError") {
                    console.error(err);
                    setError("Unable to load featured reads.");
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
        if (books.length < 2) {
            return;
        }

        const timer = setInterval(() => {
            setCurrent((previous) =>
                (previous + 1) % books.length
            );
        }, 5000);

        return () => clearInterval(timer);
    }, [books.length]);

    const nextBook = () => {
        if (books.length > 0) {
            setCurrent((previous) =>
                (previous + 1) % books.length
            );
        }
    };

    const previousBook = () => {
        if (books.length > 0) {
            setCurrent((previous) =>
                (previous - 1 + books.length) % books.length
            );
        }
    };

    const book = books[current];

    return (
        <section className="book-slideshow">
            <h2>Featured Reads</h2>

            <p>Discover some of my favorite books.</p>

            {loading && (
                <p role="status">Loading featured reads...</p>
            )}

            {error && (
                <p role="alert">{error}</p>
            )}

            {!loading && !error && !book && (
                <p>No featured books are currently available.</p>
            )}

            {!loading && !error && book && (
                <div className="slideshow-card">
                    <Link
                        to={`/book/${book._id}`}
                        aria-label={`View ${book.title}`}
                    >
                        {book.img_name &&
                        !failedImages[book._id] ? (
                            <img
                                src={getBookImage(book.img_name)}
                                alt={book.title}
                                onError={() =>
                                    setFailedImages((previous) => ({
                                        ...previous,
                                        [book._id]: true
                                    }))
                                }
                            />
                        ) : (
                            <div className="book-cover-placeholder">
                                <span>📖</span>
                                <p>No Cover Available</p>
                            </div>
                        )}
                    </Link>

                    <h3>{book.title}</h3>
                    <p>{book.author}</p>

                    <Link
                        className="button"
                        to={`/book/${book._id}`}
                    >
                        View Book →
                    </Link>

                    <div className="slideshow-controls">
                        <button
                            onClick={previousBook}
                            type="button"
                            disabled={books.length < 2}
                        >
                            ← Previous
                        </button>

                        <span>
                            {current + 1} / {books.length}
                        </span>

                        <button
                            onClick={nextBook}
                            type="button"
                            disabled={books.length < 2}
                        >
                            Next →
                        </button>
                    </div>
                </div>
            )}
        </section>
    );
}

export default BookSlideshow;
