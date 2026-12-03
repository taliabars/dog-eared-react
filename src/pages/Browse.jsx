
import { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import BookCard from "../components/BookCard";
import AddBookForm from "../components/AddBookForm";
import EditBookForm from "../components/EditBookForm";
import { API_URL } from "../api";
import "./Browse.css";
import "./BrowseActions.css";

function Browse() {
    const [searchParams, setSearchParams] = useSearchParams();

    const [books, setBooks] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [message, setMessage] = useState("");
    const [editingBook, setEditingBook] = useState(null);
    const [deletingId, setDeletingId] = useState(null);
    const [busyId, setBusyId] = useState(null);

    const [searchInput, setSearchInput] = useState("");
    const [search, setSearch] = useState("");
    const [ratingFilter, setRatingFilter] = useState("");
    const [lengthFilter, setLengthFilter] = useState("");

    const genreFilter = searchParams.get("genre") || "";

    const setGenreFilter = (genre) => {
        setSearchParams((previous) => {
            const next = new URLSearchParams(previous);

            if (genre) {
                next.set("genre", genre);
            } else {
                next.delete("genre");
            }

            return next;
        });
    };

    useEffect(() => {
        const controller = new AbortController();

        const getBooks = async () => {
            try {
                const response = await fetch(API_URL, {
                    signal: controller.signal
                });

                if (!response.ok) {
                    throw new Error("Could not load books");
                }

                const data = await response.json();
                setBooks(data);
            } catch (err) {
                if (err.name !== "AbortError") {
                    console.error(err);
                    setError(
                        "Unable to load books. Please try again later."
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

    const genres = [...new Set([
        ...books.map((book) => book.genre),
        ...(genreFilter ? [genreFilter] : [])
    ])].sort();

    const filteredBooks = books.filter((book) => {
        const searchTerm = search.trim().toLowerCase();

        const matchesSearch =
            book.title.toLowerCase().includes(searchTerm) ||
            book.author.toLowerCase().includes(searchTerm);

        const matchesGenre =
            !genreFilter ||
            book.genre.toLowerCase() === genreFilter.toLowerCase();

        const matchesRating =
            !ratingFilter ||
            book.rating === Number(ratingFilter);

        let matchesLength = true;

        if (lengthFilter === "short") {
            matchesLength = book.pages < 300;
        } else if (lengthFilter === "medium") {
            matchesLength =
                book.pages >= 300 && book.pages <= 400;
        } else if (lengthFilter === "long") {
            matchesLength = book.pages > 400;
        }

        return (
            matchesSearch &&
            matchesGenre &&
            matchesRating &&
            matchesLength
        );
    });

    const handleSearch = (event) => {
        event.preventDefault();
        setSearch(searchInput);
    };

    const clearFilters = () => {
        setSearchInput("");
        setSearch("");
        setGenreFilter("");
        setRatingFilter("");
        setLengthFilter("");
    };

    const handleBookAdded = (newBook) => {
        setBooks((previous) => [...previous, newBook]);
        setMessage(`${newBook.title} was added successfully!`);
        setError("");
        clearFilters();
    };

    const handleBookUpdated = (updatedBook) => {
        setBooks((previous) =>
            previous.map((book) =>
                book._id === updatedBook._id
                    ? updatedBook
                    : book
            )
        );

        setEditingBook(null);
        setMessage(`${updatedBook.title} was updated successfully!`);
        setError("");
        clearFilters();
    };

    const handleDelete = async (id) => {
        setBusyId(id);
        setError("");
        setMessage("");

        try {
            const response = await fetch(`${API_URL}/${id}`, {
                method: "DELETE"
            });

            const result = await response.json();

            if (!response.ok) {
                throw new Error(
                    result.message || "Unable to delete book."
                );
            }

            setBooks((previous) =>
                previous.filter((book) => book._id !== id)
            );

            setMessage("Book deleted successfully!");
            setDeletingId(null);

            if (editingBook?._id === id) {
                setEditingBook(null);
            }
        } catch (err) {
            console.error(err);
            setError(err.message || "Could not delete book.");
        } finally {
            setBusyId(null);
        }
    };

    return (
        <main className="browse-page">
            <h2 className="page-title">Browse Books</h2>

            <p className="page-subtitle">
                Explore recommendations and find something worth
                adding to your TBR.
            </p>

            <form
                className="search-area"
                onSubmit={handleSearch}
            >
                <input
                    type="text"
                    placeholder="Search by title or author..."
                    aria-label="Search by title or author"
                    value={searchInput}
                    onChange={(event) =>
                        setSearchInput(event.target.value)
                    }
                />

                <button type="submit">Search</button>
            </form>

            <h3>Filter by:</h3>

            <div className="filters">
                <select
                    className="filter"
                    aria-label="Filter by genre"
                    value={genreFilter}
                    onChange={(event) =>
                        setGenreFilter(event.target.value)
                    }
                >
                    <option value="">All Genres</option>

                    {genres.map((genre) => (
                        <option key={genre} value={genre}>
                            {genre}
                        </option>
                    ))}
                </select>

                <select
                    className="filter"
                    aria-label="Filter by rating"
                    value={ratingFilter}
                    onChange={(event) =>
                        setRatingFilter(event.target.value)
                    }
                >
                    <option value="">All Ratings</option>
                    <option value="5">5 Stars</option>
                    <option value="4">4 Stars</option>
                    <option value="3">3 Stars</option>
                    <option value="2">2 Stars</option>
                    <option value="1">1 Star</option>
                </select>

                <select
                    className="filter"
                    aria-label="Filter by length"
                    value={lengthFilter}
                    onChange={(event) =>
                        setLengthFilter(event.target.value)
                    }
                >
                    <option value="">All Lengths</option>

                    <option value="short">
                        Under 300 Pages
                    </option>

                    <option value="medium">
                        300-400 Pages
                    </option>

                    <option value="long">
                        Over 400 Pages
                    </option>
                </select>

                <button
                    type="button"
                    className="clear-filters"
                    onClick={clearFilters}
                >
                    Clear Filters
                </button>
            </div>

            {!loading && (
                <AddBookForm onBookAdded={handleBookAdded} />
            )}

            {editingBook && (
                <EditBookForm
                    key={editingBook._id}
                    book={editingBook}
                    onBookUpdated={handleBookUpdated}
                    onCancel={() => setEditingBook(null)}
                />
            )}

            <h2>
                {search || genreFilter ||
                ratingFilter || lengthFilter
                    ? "Matching Books"
                    : "All Books"}
            </h2>

            {message && (
                <p className="browse-success" role="status">
                    {message}
                </p>
            )}

            {error && (
                <p className="browse-error" role="alert">
                    {error}
                </p>
            )}

            {loading && (
                <p role="status">
                    Loading book recommendations...
                </p>
            )}

            {!loading && (
                <>
                    <p aria-live="polite">
                        Showing {filteredBooks.length} of{" "}
                        {books.length} recommendations
                    </p>

                    {filteredBooks.length === 0 && !error && (
                        <div className="no-books-found">
                            <h3>No matching books found</h3>

                            <p>
                                Try a different search or change
                                your filters to discover more books.
                            </p>

                            <button
                                type="button"
                                onClick={clearFilters}
                            >
                                Clear Filters
                            </button>
                        </div>
                    )}

                    <div className="editable-book-grid">
                        {filteredBooks.map((book) => (
                            <div
                                className="editable-book-entry"
                                key={book._id}
                            >
                                <BookCard
                                    title={book.title}
                                    author={book.author}
                                    genre={book.genre}
                                    image={book.img_name}
                                    rating={book.rating}
                                    browse={true}
                                    link={`/book/${book._id}`}
                                />

                                <div className="book-actions">
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setEditingBook(book);
                                            setMessage("");
                                            setDeletingId(null);
                                        }}
                                        disabled={busyId !== null}
                                    >
                                        Edit Book
                                    </button>

                                    <button
                                        type="button"
                                        className="delete-book-button"
                                        onClick={() =>
                                            setDeletingId(book._id)
                                        }
                                        disabled={busyId !== null}
                                    >
                                        Delete Book
                                    </button>
                                </div>

                                {deletingId === book._id && (
                                    <div className="delete-confirmation">
                                        <p>
                                            Delete "{book.title}"?
                                        </p>

                                        <button
                                            type="button"
                                            disabled={busyId !== null}
                                            onClick={() =>
                                                handleDelete(book._id)
                                            }
                                        >
                                            {busyId === book._id
                                                ? "Deleting..."
                                                : "Yes, Delete"}
                                        </button>

                                        <button
                                            type="button"
                                            disabled={busyId !== null}
                                            onClick={() =>
                                                setDeletingId(null)
                                            }
                                        >
                                            Cancel
                                        </button>
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                </>
            )}
        </main>
    );
}

export default Browse;
