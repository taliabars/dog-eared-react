
import { Link } from "react-router-dom";
import "./GenreCard.css";

function GenreCard({ name, image, link }) {
    return (
        <Link
            className="genre"
            to={link || "/browse"}
            aria-label={`Browse ${name.toLowerCase()} books`}
        >
            <img
                src={`${import.meta.env.BASE_URL}images/${image}`}
                alt={name}
            />

            <h3>{name}</h3>
        </Link>
    );
}

export default GenreCard;
