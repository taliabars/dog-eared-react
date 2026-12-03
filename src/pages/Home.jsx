
import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import BookCard from "../components/BookCard";
import GenreCard from "../components/GenreCard";
import ReadingListCard from "../components/ReadingListCard";
import BookCarousel from "../components/BookCarousel";
import BookSlideshow from "../components/BookSlideshow";
import { API_URL } from "../api";
import "./Home.css";

const genres = [
    {
        name: "ROMANCE",
        image: "romance.jpg",
        genre: "Romance"
    },
    {
        name: "THRILLER",
        image: "thriller.jpg",
        genre: "Thriller"
    },
    {
        name: "FANTASY",
        image: "fantasy.jpg",
        genre: "Fantasy"
    },
    {
        name: "MYSTERY",
        image: "mystery.jpg",
        genre: "Mystery"
    },
    {
        name: "HISTORICAL FICTION",
        image: "historical.jpg",
        genre: "Historical Fiction"
    },
    {
        name: "CONTEMPORARY FICTION",
        image: "contemporary.jpg",
        genre: "Contemporary Fiction"
    }
];

function Home() {
    const [books, setBooks] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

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
                    setError("Unable to load featured books.");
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

    const featuredIds = [1, 12, 2, 10];

    const featuredBooks = featuredIds
        .map((id) => books.find((book) => book._id === id))
        .filter((book) => book && book.rating === 5);

    return (
        <main>
            <section id="hero">
                <div className="hero-text">
                    <h2>Find your next<br />favorite read.</h2>

                    <p>
                        Discover books you'll actually want to read, with
                        recommendations for every mood, genre, and reading
                        obsession.
                    </p>

                    <Link className="button" to="/find">
                        Find Your Next Read
                    </Link>
                </div>

                <img
                    src={`${import.meta.env.BASE_URL}images/hero.jpg`}
                    alt="Books and coffee"
                />
            </section>

            <section id="top-picks">
                <h2>Books I Can't Stop Recommending</h2>

                <p>Five-star reads that deserve a spot on your TBR.</p>

                {loading && (
                    <p role="status">Loading featured books...</p>
                )}

                {error && (
                    <p role="alert">{error}</p>
                )}

                {!loading && !error && (
                    <div className="columns">
                        {featuredBooks.map((book) => (
                            <BookCard
                                key={book._id}
                                title={book.title}
                                author={book.author}
                                image={book.img_name}
                                genre={book.genre}
                                rating={book.rating}
                                link={`/book/${book._id}`}
                            />
                        ))}

                        {featuredBooks.length === 0 && (
                            <p>
                                Explore Browse Books for more
                                recommendations.
                            </p>
                        )}
                    </div>
                )}
            </section>

            <section id="genres">
                <h2>Pick Your Poison</h2>

                <p>
                    Browse by genre and find exactly what
                    you're in the mood for.
                </p>

                <div className="genre-columns">
                    {genres.map((genre) => (
                        <GenreCard
                            key={genre.name}
                            name={genre.name}
                            image={genre.image}
                            link={`/browse?genre=${encodeURIComponent(
                                genre.genre
                            )}`}
                        />
                    ))}
                </div>
            </section>

            <section id="reading-mood">
                <h2>What's your reading mood?</h2>

                <p>
                    Choose what you're craving and we'll help
                    you find your next read.
                </p>

                <div className="mood-options">
                    <Link to="/reading-list/romance">
                        I want something romantic
                    </Link>

                    <Link to="/reading-list/cant-put-down">
                        Keep me on the edge of my seat
                    </Link>

                    <Link to="/browse?genre=Historical%20Fiction">
                        Take me somewhere else
                    </Link>

                    <Link to="/reading-list/emotional-reads">
                        Make me feel something
                    </Link>
                </div>

                <Link className="light-button" to="/find">
                    Find My Book →
                </Link>
            </section>

            <section id="reading-lists">
                <h2>A List for Every Mood</h2>

                <p>
                    Curated reads for whatever you're
                    looking for next.
                </p>

                <div className="columns">
                    <ReadingListCard
                        title="Books Worth the Hype"
                        image="hype.jpg"
                        link="/reading-list/worth-the-hype"
                    />

                    <ReadingListCard
                        title="Can't-Put-It-Down Reads"
                        image="cant-put-down.jpg"
                        link="/reading-list/cant-put-down"
                    />

                    <ReadingListCard
                        title="Books That Will Make You Cry"
                        image="cry.jpg"
                        link="/reading-list/emotional-reads"
                    />
                </div>
            </section>

            <BookCarousel />

            <BookSlideshow />
        </main>
    );
}

export default Home;
