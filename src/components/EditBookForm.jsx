
import { useState, useEffect } from "react";
import { API_URL, getBookImage } from "../api";
import "./EditBookForm.css";

function EditBookForm({ book, onBookUpdated, onCancel }) {
    const [formData, setFormData] = useState({
        title: book.title,
        author: book.author,
        genre: book.genre,
        rating: String(book.rating),
        pages: String(book.pages)
    });

    const [image, setImage] = useState(null);
    const [preview, setPreview] = useState("");
    const [imageError, setImageError] = useState(false);
    const [errors, setErrors] = useState([]);
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        setImageError(false);

        if (!image) {
            setPreview(getBookImage(book.img_name));
            return;
        }

        const imageURL = URL.createObjectURL(image);
        setPreview(imageURL);

        return () => URL.revokeObjectURL(imageURL);
    }, [image, book.img_name]);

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
            setErrors([
                "Please select a JPG, PNG, or WEBP image."
            ]);

            setImage(null);
            event.target.value = "";
            return;
        }

        if (file.size > 5 * 1024 * 1024) {
            setErrors([
                "The cover image must be 5 MB or smaller."
            ]);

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

        if (!Number.isInteger(rating) ||
            rating < 1 ||
            rating > 5) {
            newErrors.push(
                "Rating must be a whole number from 1 to 5."
            );
        }

        const pages = Number(formData.pages);

        if (!formData.pages.trim() ||
            !Number.isInteger(pages) ||
            pages < 1 ||
            pages > 5000) {
            newErrors.push(
                "Pages must be a whole number from 1 to 5000."
            );
        }

        return newErrors;
    };

    const handleSubmit = async (event) => {
        event.preventDefault();

        if (saving) return;

        setErrors([]);

        const validationErrors = validateBook();

        if (validationErrors.length > 0) {
            setErrors(validationErrors);
            return;
        }

        const updatedData = new FormData();

        updatedData.append("title", formData.title.trim());
        updatedData.append("author", formData.author.trim());
        updatedData.append("genre", formData.genre.trim());
        updatedData.append("rating", formData.rating);
        updatedData.append("pages", formData.pages);

        if (image) {
            updatedData.append("image", image);
        }

        setSaving(true);

        try {
            const response = await fetch(
                `${API_URL}/${book._id}`,
                {
                    method: "PUT",
                    body: updatedData
                }
            );

            const result = await response.json();

            if (!response.ok) {
                setErrors(
                    result.errors ||
                    [result.message || "Unable to update book."]
                );

                return;
            }

            onBookUpdated(result.book);
        } catch (error) {
            console.error(error);

            setErrors([
                "Could not connect to the server. Please try again."
            ]);
        } finally {
            setSaving(false);
        }
    };

    return (
        <section className="edit-book-section">
            <h2>Edit Book</h2>

            <p>Update the information for {book.title}.</p>

            <form
                className="edit-book-form"
                onSubmit={handleSubmit}
                encType="multipart/form-data"
            >
                <label htmlFor="edit-title">Book Title</label>

                <input
                    id="edit-title"
                    name="title"
                    value={formData.title}
                    onChange={handleChange}
                    maxLength="150"
                    required
                />

                <label htmlFor="edit-author">Author</label>

                <input
                    id="edit-author"
                    name="author"
                    value={formData.author}
                    onChange={handleChange}
                    maxLength="100"
                    required
                />

                <label htmlFor="edit-genre">Genre</label>

                <input
                    id="edit-genre"
                    name="genre"
                    value={formData.genre}
                    onChange={handleChange}
                    maxLength="50"
                    required
                />

                <div className="edit-book-row">
                    <div>
                        <label htmlFor="edit-rating">Rating</label>

                        <select
                            id="edit-rating"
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
                        <label htmlFor="edit-pages">
                            Number of Pages
                        </label>

                        <input
                            type="number"
                            id="edit-pages"
                            name="pages"
                            min="1"
                            max="5000"
                            step="1"
                            value={formData.pages}
                            onChange={handleChange}
                            required
                        />
                    </div>
                </div>

                <label htmlFor="edit-image">
                    Book Cover Image
                </label>

                <div className="edit-cover-upload">
                    <h3>
                        {image ? "New Cover Preview" : "Current Cover"}
                    </h3>

                    {preview && !imageError ? (
                        <img
                            className="edit-cover-preview"
                            src={preview}
                            alt={`Book cover for ${book.title}`}
                            onError={() => setImageError(true)}
                        />
                    ) : (
                        <div className="edit-cover-placeholder">
                            <span aria-hidden="true">📖</span>
                            <p>No Cover Available</p>
                        </div>
                    )}

                    <input
                        type="file"
                        id="edit-image"
                        name="image"
                        accept="image/jpeg,image/png,image/webp"
                        onChange={handleImageChange}
                        disabled={saving}
                    />

                    <p className="edit-cover-hint">
                        Choose a new image to replace the current
                        cover, or leave this unchanged to keep it.
                    </p>

                    <p className="edit-cover-hint">
                        JPG, PNG or WEBP · Maximum 5 MB
                    </p>
                </div>

                <div className="edit-book-buttons">
                    <button type="submit" disabled={saving}>
                        {saving ? "Saving..." : "Save Changes →"}
                    </button>

                    <button
                        type="button"
                        className="cancel-button"
                        onClick={onCancel}
                        disabled={saving}
                    >
                        Cancel
                    </button>
                </div>

                {errors.length > 0 && (
                    <div className="edit-book-errors" role="alert">
                        {errors.map((error, index) => (
                            <p key={index}>{error}</p>
                        ))}
                    </div>
                )}
            </form>
        </section>
    );
}

export default EditBookForm;
