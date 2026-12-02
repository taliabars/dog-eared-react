
import { useState, useEffect, useRef } from "react";
import { API_URL } from "../api";
import "./AddBookForm.css";

const initialForm = {
    title: "",
    author: "",
    genre: "",
    rating: "5",
    pages: ""
};

function AddBookForm({ onBookAdded }) {
    const [formData, setFormData] = useState(initialForm);
    const [image, setImage] = useState(null);
    const [preview, setPreview] = useState("");
    const [errors, setErrors] = useState([]);
    const [message, setMessage] = useState("");
    const [sending, setSending] = useState(false);

    const fileInput = useRef(null);

    useEffect(() => {
        if (!image) {
            setPreview("");
            return;
        }

        const imageURL = URL.createObjectURL(image);
        setPreview(imageURL);

        return () => URL.revokeObjectURL(imageURL);
    }, [image]);

    const handleChange = (event) => {
        const { name, value } = event.target;

        setFormData((previous) => ({
            ...previous,
            [name]: value
        }));
    };

    const handleImageChange = (event) => {
        const file = event.target.files[0];

        setErrors([]);
        setMessage("");

        if (!file) {
            setImage(null);
            return;
        }

        const allowedTypes = [
            "image/jpeg",
            "image/png",
            "image/webp"
        ];

        if (!allowedTypes.includes(file.type)) {
            setErrors(["Please select a JPG, PNG, or WEBP image."]);
            setImage(null);
            event.target.value = "";
            return;
        }

        if (file.size > 5 * 1024 * 1024) {
            setErrors(["The cover image must be 5 MB or smaller."]);
            setImage(null);
            event.target.value = "";
            return;
        }

        setImage(file);
    };

    const validateBook = () => {
        const newErrors = [];

        if (formData.title.trim().length < 2 ||
            formData.title.trim().length > 150) {
            newErrors.push("Title must be 2-150 characters.");
        }

        if (formData.author.trim().length < 2 ||
            formData.author.trim().length > 100) {
            newErrors.push("Author must be 2-100 characters.");
        }

        if (formData.genre.trim().length < 2 ||
            formData.genre.trim().length > 50) {
            newErrors.push("Genre must be 2-50 characters.");
        }

        const rating = Number(formData.rating);

        if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
            newErrors.push("Rating must be a whole number from 1 to 5.");
        }

        const pages = Number(formData.pages);

        if (!formData.pages.trim() ||
            !Number.isInteger(pages) ||
            pages < 1 ||
            pages > 5000) {
            newErrors.push("Pages must be a whole number from 1 to 5000.");
        }

        if (!image) {
            newErrors.push("A book cover image is required.");
        }

        return newErrors;
    };

    const handleSubmit = async (event) => {
        event.preventDefault();

        if (sending) return;

        setErrors([]);
        setMessage("");

        const validationErrors = validateBook();

        if (validationErrors.length > 0) {
            setErrors(validationErrors);
            return;
        }

        const newBook = new FormData();

        newBook.append("title", formData.title.trim());
        newBook.append("author", formData.author.trim());
        newBook.append("genre", formData.genre.trim());
        newBook.append("rating", formData.rating);
        newBook.append("pages", formData.pages);
        newBook.append("image", image);

        setSending(true);

        try {
            const response = await fetch(API_URL, {
                method: "POST",
                body: newBook
            });

            const result = await response.json();

            if (!response.ok) {
                setErrors(
                    result.errors ||
                    [result.message || "Unable to add book."]
                );
                return;
            }

            onBookAdded(result.book);

            setMessage("Book added successfully!");
            setFormData(initialForm);
            setImage(null);

            if (fileInput.current) {
                fileInput.current.value = "";
            }
        } catch (error) {
            console.error(error);

            setErrors([
                "Could not connect to the server. Please try again."
            ]);
        } finally {
            setSending(false);
        }
    };

    return (
        <section className="add-book-section">
            <h2>Add a Book</h2>

            <p>
                Have a book recommendation? Add it to the
                Dog-Eared collection!
            </p>

            <form
                className="add-book-form"
                onSubmit={handleSubmit}
                encType="multipart/form-data"
            >
                <label htmlFor="book-title">Book Title</label>

                <input
                    type="text"
                    id="book-title"
                    name="title"
                    value={formData.title}
                    onChange={handleChange}
                    placeholder="Enter the book title"
                    maxLength="150"
                    required
                />

                <label htmlFor="book-author">Author</label>

                <input
                    type="text"
                    id="book-author"
                    name="author"
                    value={formData.author}
                    onChange={handleChange}
                    placeholder="Enter the author's name"
                    maxLength="100"
                    required
                />

                <label htmlFor="book-genre">Genre</label>

                <input
                    type="text"
                    id="book-genre"
                    name="genre"
                    value={formData.genre}
                    onChange={handleChange}
                    placeholder="Romance, Mystery, Fantasy..."
                    maxLength="50"
                    required
                />

                <div className="add-book-row">
                    <div>
                        <label htmlFor="book-rating">Rating</label>

                        <select
                            id="book-rating"
                            name="rating"
                            value={formData.rating}
                            onChange={handleChange}
                        >
                            <option value="5">5 Stars</option>
                            <option value="4">4 Stars</option>
                            <option value="3">3 Stars</option>
                            <option value="2">2 Stars</option>
                            <option value="1">1 Star</option>
                        </select>
                    </div>

                    <div>
                        <label htmlFor="book-pages">
                            Number of Pages
                        </label>

                        <input
                            type="number"
                            id="book-pages"
                            name="pages"
                            value={formData.pages}
                            onChange={handleChange}
                            placeholder="350"
                            min="1"
                            max="5000"
                            step="1"
                            required
                        />
                    </div>
                </div>

                <label htmlFor="book-image">
                    Book Cover Image
                </label>

                <div className="cover-upload">
                    {preview ? (
                        <img
                            className="cover-preview"
                            src={preview}
                            alt="Selected book cover preview"
                        />
                    ) : (
                        <div className="cover-upload-empty">
                            <span aria-hidden="true">📖</span>
                            <h3>Upload a book cover</h3>
                            <p>
                                Choose an image of the book
                                you're recommending.
                            </p>
                        </div>
                    )}

                    <input
                        type="file"
                        id="book-image"
                        name="image"
                        accept="image/jpeg,image/png,image/webp"
                        ref={fileInput}
                        onChange={handleImageChange}
                        disabled={sending}
                    />

                    <p className="add-book-hint">
                        JPG, PNG or WEBP · Maximum 5 MB
                    </p>
                </div>

                <button
                    className="button"
                    type="submit"
                    disabled={sending}
                >
                    {sending ? "Adding Book..." : "Add Book →"}
                </button>

                {message && (
                    <p className="add-book-success" role="status">
                        {message}
                    </p>
                )}

                {errors.length > 0 && (
                    <div className="add-book-errors" role="alert">
                        {errors.map((error, index) => (
                            <p key={index}>{error}</p>
                        ))}
                    </div>
                )}
            </form>
        </section>
    );
}

export default AddBookForm;
