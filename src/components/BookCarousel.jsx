
import { useState, useEffect } from "react";
import { Swiper, SwiperSlide } from "swiper/react";
import { Navigation, Pagination, Autoplay } from "swiper/modules";
import { Link } from "react-router-dom";
import { API_URL, getBookImage } from "../api";

import "swiper/css";
import "swiper/css/navigation";
import "swiper/css/pagination";
import "./BookCarousel.css";

const featuredIds = [1, 2, 4, 5, 10, 3];

function BookCarousel() {
    const [books, setBooks] = useState([]);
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

    return (
        <section className="book-carousel-section">
            <h2>More Books to Love</h2>

            <p>
                Swipe through some more of my favorite recommendations.
            </p>

            {loading && (
                <p role="status">Loading recommendations...</p>
            )}

            {error && (
                <p role="alert">{error}</p>
            )}

            {!loading && !error && books.length === 0 && (
                <p>No featured books are currently available.</p>
            )}

            {!loading && !error && books.length > 0 && (
                <Swiper
                    modules={[Navigation, Pagination, Autoplay]}
                    spaceBetween={25}
                    slidesPerView={1}
                    navigation
                    pagination={{ clickable: true }}
                    autoplay={
                        books.length > 1
                            ? {
                                delay: 4000,
                                disableOnInteraction: false
                            }
                            : false
                    }
                    breakpoints={{
                        600: {
                            slidesPerView: Math.min(2, books.length)
                        },
                        900: {
                            slidesPerView: Math.min(3, books.length)
                        }
                    }}
                    className="book-swiper"
                >
                    {books.map((book) => (
                        <SwiperSlide key={book._id}>
                            <div className="carousel-book">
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
                            </div>
                        </SwiperSlide>
                    ))}
                </Swiper>
            )}
        </section>
    );
}

export default BookCarousel;
