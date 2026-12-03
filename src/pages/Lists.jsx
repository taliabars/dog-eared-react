
import { Link } from "react-router-dom";
import ReadingListCard from "../components/ReadingListCard";
import { readingLists } from "../readingLists";
import "./Lists.css";

function Lists() {
    const featuredList = readingLists[0];
    const otherLists = readingLists.slice(1);

    return (
        <main className="lists-page">
            <h2 className="page-title">Reading Lists</h2>

            <p className="page-subtitle">
                Curated collections for every mood, season,
                and reading obsession.
            </p>

            <section className="featured-list">
                <div className="featured-text">
                    <p>FEATURED LIST</p>

                    <h2>{featuredList.title}</h2>

                    <p>{featuredList.description}</p>

                    <Link
                        className="button"
                        to={`/reading-list/${featuredList.id}`}
                    >
                        Explore the List →
                    </Link>
                </div>

                <img
                    src={`${import.meta.env.BASE_URL}images/${featuredList.image}`}
                    alt={featuredList.title}
                />
            </section>

            <section className="more-lists">
                <h2>Explore More Lists</h2>

                <p>
                    There's a list for whatever you're
                    in the mood to read.
                </p>

                <div className="list-grid">
                    {otherLists.map((list) => (
                        <div
                            className="list-entry"
                            key={list.id}
                        >
                            <ReadingListCard
                                title={list.title}
                                image={list.image}
                                link={`/reading-list/${list.id}`}
                            />

                            <p>{list.description}</p>
                        </div>
                    ))}
                </div>
            </section>
        </main>
    );
}

export default Lists;
