import {BookService} from "./BookService.js";
import {Book, BookGenres, BookStatus, PickRecord} from "../model/book.js";
import {HttpError} from "../errorHandler/HttpError.js";

class BookServiceImplEmbedded implements BookService {
    private books: Book[] = [
        // 1. Книга в наличии (IN_STOCK)
        {
            id: "f83a-4e2b-9c1d-1a2b3c4d5e6f",
            title: "Pride and Prejudice",
            author: "Jane Austen",
            genre: BookGenres.CLASSIC,
            year: 1813,
            status: BookStatus.IN_STOCK,
            pickList: []
        },

        // 2. Книга на руках у читателя (ON_HAND)
        {
            id: "b2c1-a3d4-e5f6-7g8h9i0j1k2l",
            title: "The Martian",
            author: "Andy Weir",
            genre: BookGenres.FANTASY,
            year: 2011,
            status: BookStatus.ON_HAND,
            pickList: [
                {
                    readerId: 101,
                    readerName: "Alexey Petrov",
                    pickDate: new Date("2025-11-10T10:00:00Z").toISOString(),
                    returnDate: null // Null означает, что книга еще не возвращена
                }
            ]
        },

        // 3. Книга, которая была взята и возвращена
        {
            id: "d9e8-c7b6-a5f4-e3d2c1b0a987",
            title: "The Girl with the Dragon Tattoo",
            author: "Stieg Larsson",
            genre: BookGenres.DETECTIVE,
            year: 2005,
            status: BookStatus.IN_STOCK,
            pickList: [
                {
                    readerId: 205,
                    readerName: "Maria Ivanova",
                    pickDate: new Date("2025-09-01T15:00:00Z").toISOString(),
                    returnDate: new Date("2025-09-15T12:00:00Z").toISOString() // Возвращена
                }
            ]
        }
    ];



    async addBook(book: Book): Promise<void> {
        if (this.books.find(item => item.id === book.id))
            throw new HttpError(409, `Book with id: ${book.id} already exists`);
        this.books.push(book);
    }

    async getAllBooks(): Promise<Book[]> {
        return [...this.books];
    }

    async getBookByAuthor(author: string): Promise<Book[]> {
        return this.books.filter(book => 
            book.author.toLowerCase().includes(author.toLowerCase())
        );
    }

    async pickBook(id: string, reader: string, readerId: number): Promise<void> {
        const book = this.books.find(b => b.id === id);
        if (!book) throw new HttpError(404, "Book not found");
        
        if (book.status !== BookStatus.IN_STOCK) {
            throw new HttpError(400, "Book is not available for picking");
        }

        const pickRecord: PickRecord = {
            readerId,
            readerName: reader,
            pickDate: new Date().toISOString(),
            returnDate: null
        };

        book.pickList.push(pickRecord);
        book.status = BookStatus.ON_HAND;
    }

    async returnBook(id: string): Promise<void> {
        const book = this.books.find(b => b.id === id);
        if (!book) throw new HttpError(404, "Book not found");
        
        if (book.status !== BookStatus.ON_HAND) {
            throw new HttpError(400, "Book is not currently picked");
        }

        const activePick = book.pickList.find(pick => pick.returnDate === null);
        if (activePick) {
            activePick.returnDate = new Date().toISOString();
        }
        
        book.status = BookStatus.IN_STOCK;
    }

    async removeBook(id: string): Promise<Book> {
        const index = this.books.findIndex(b => b.id === id);
        if (index === -1) throw new HttpError(404, "Book not found");
        
        const [removedBook] = this.books.splice(index, 1);
        removedBook.status = BookStatus.REMOVED;
        return removedBook;
    }
}

export const bookServiceEmbedded = new BookServiceImplEmbedded();