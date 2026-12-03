
import { useState, useEffect } from "react";
import { Link, useParams } from "react-router-dom";
import BookCard from "../components/BookCard";
import { API_URL } from "../api";
import { readingLists } from "../readingLists";
import "./ReadingList.css";

function ReadingList() {
    const { id = "worth-the-hype" } = useParams();

    const [books, setBooks] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const selectedList = readingLists.find(
        (list) => list.id === id
    );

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
                        "Unable to load this reading list. Please try again later."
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

    if (!selectedList) {
        return (
            <main className="reading-list-page">
                <Link to="/lists" className="back-link">
                    ← Back to Reading Lists
                </Link>

                <h2>Reading List Not Found</h2>

                <p>
                    This reading list is unavailable.
                    Explore our other collections instead.
                </p>
            </main>
        );
    }

    let featuredBooks = [];

    if (selectedList.bookIds) {
        featuredBooks = selectedList.bookIds
            .map((bookId) =>
                books.find((book) => book._id === bookId)
            )
            .filter(Boolean);
    } else if (selectedList.filter) {
        featuredBooks = books.filter(selectedList.filter);
    }

    return (
        <main className="reading-list-page">
            <Link to="/lists" className="back-link">
                ← Back to Reading Lists
            </Link>

            <h2>{selectedList.title}</h2>

            <p>{selectedList.description}</p>

            {loading && (
                <p role="status">
                    Loading your reading list...
                </p>
            )}

            {error && (
                <p role="alert">{error}</p>
            )}

            {!loading && !error && (
                <>
                    <p>
                        {featuredBooks.length}{" "}
                        {featuredBooks.length === 1
                            ? "recommendation"
                            : "recommendations"}
                    </p>

                    {featuredBooks.length > 0 ? (
                        <div className="featured-books-grid">
                            {featuredBooks.map((book) => (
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
                    ) : (
                        <p>
                            There aren't any books in this
                            collection right now. Check back
                            later or explore Browse Books.
                        </p>
                    )}

                    <Link className="button" to="/browse">
                        Explore All Books →
                    </Link>
                </>
            )}
        </main>
    );
}

export default ReadingList;
