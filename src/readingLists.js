
export const readingLists = [
    {
        id: "worth-the-hype",
        title: "Books Worth the Hype",
        image: "hype.jpg",
        description: "Popular reads that actually deserve a spot on your TBR.",
        bookIds: [1, 2, 4, 10]
    },
    {
        id: "cant-put-down",
        title: "Can't-Put-It-Down Reads",
        image: "cant-put-down.jpg",
        description: "Books that will keep you up way too late.",
        bookIds: [2, 1, 8, 6]
    },
    {
        id: "emotional-reads",
        title: "Books That Will Make You Cry",
        image: "cry.jpg",
        description: "Stories for when you need a good emotional read.",
        bookIds: [1, 5, 10, 11]
    },
    {
        id: "beach-reads",
        title: "Perfect Beach Reads",
        image: "beach-reads.jpg",
        description: "Easy, entertaining books made for sunny days.",
        bookIds: [3, 4, 6, 12]
    },
    {
        id: "five-star-favorites",
        title: "Five-Star Favorites",
        image: "hype.jpg",
        description: "The books that earned the highest rating.",
        filter: (book) => book.rating === 5
    },
    {
        id: "romance",
        title: "Romance Worth Rooting For",
        image: "romance.jpg",
        description: "Love stories that are actually worth the hype.",
        filter: (book) =>
            book.genre.toLowerCase().includes("romance")
    },
    {
        id: "mystery",
        title: "Mysteries to Get Lost In",
        image: "mystery.jpg",
        description: "Twisty reads that will keep you guessing.",
        filter: (book) =>
            book.genre.toLowerCase().includes("mystery") ||
            book.genre.toLowerCase().includes("thriller")
    }
];
