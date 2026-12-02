
import { useState } from "react";
import { Link } from "react-router-dom";
import { getBookImage } from "../api";
import "./BookCard.css";

function BookCard({
    title,
    author,
    image,
    genre,
    rating = 5,
    browse = false,
    link
}) {
    const [failedImage, setFailedImage] = useState("");

    const imagePath = getBookImage(image);

    const showPlaceholder =
        !imagePath || failedImage === imagePath;

    const bookCover = showPlaceholder ? (
        <div
            className="book-cover-placeholder"
            role="img"
            aria-label={`No cover available for ${title}`}
        >
            <span>📖</span>
            <p>No Cover Available</p>
        </div>
    ) : (
        <img
            src={imagePath}
            alt={title}
            onError={() => setFailedImage(imagePath)}
        />
    );

    return (
        <section className={browse ? "book-card" : "book"}>
            {link ? (
                <Link
                    to={link}
                    className="book-cover-link"
                    aria-label={`View details for ${title}`}
                >
                    {bookCover}
                </Link>
            ) : (
                bookCover
            )}

            <h3>
                {link ? (
                    <Link className="book-title-link" to={link}>
                        {title}
                    </Link>
                ) : (
                    title
                )}
            </h3>

            <p>{author}</p>

            <p aria-label={`${rating} out of 5 stars`}>
                {"★".repeat(rating)}
            </p>

            <p>{genre}</p>

            {browse && link && (
                <Link className="button" to={link}>
                    View Book →
                </Link>
            )}
        </section>
    );
}

export default BookCard;
