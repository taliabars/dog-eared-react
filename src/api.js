
export const SERVER_URL = import.meta.env.DEV
    ? "http://localhost:3000"
    : "https://dog-eared-server.onrender.com";

export const API_URL = `${SERVER_URL}/api/books`;

export function getBookImage(image) {
    if (!image) {
        return "";
    }

    if (image.startsWith("uploads/")) {
        return `${SERVER_URL}/${image}`;
    }

    return `${import.meta.env.BASE_URL}images/${image}`;
}
