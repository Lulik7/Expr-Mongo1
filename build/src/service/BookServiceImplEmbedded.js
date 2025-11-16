var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
import { BookStatus } from "../model/book.js";
import { HttpError } from "../errorHandler/HttpError.js";
class BookServiceImplEmbedded {
    constructor() {
        this.books = [
            {
                id: "f83a-4e2b-9c1d-1a2b3c4d5e6f",
                title: "Project Hail Mary",
                author: "Andy Weir",
                genre: "Science Fiction",
                year: 2021,
                status: "Available",
                pickList: [
                    {
                        userId: "u12345",
                        pickupDate: new Date("2025-10-01T10:00:00Z")
                    },
                    {
                        userId: "u67890",
                        pickupDate: new Date("2025-10-15T14:30:00Z")
                    }
                ]
            }
        ];
    }
    addBook(book) {
        return __awaiter(this, void 0, void 0, function* () {
            if (this.books.find(item => item.id === book.id))
                throw new HttpError(409, `Book with id: ${book.id} already exists`);
            this.books.push(book);
        });
    }
    getAllBooks() {
        return __awaiter(this, void 0, void 0, function* () {
            return [...this.books];
        });
    }
    getBookByAuthor(author) {
        return __awaiter(this, void 0, void 0, function* () {
            return this.books.filter(book => book.author.toLowerCase().includes(author.toLowerCase()));
        });
    }
    pickBook(id, reader, readerId) {
        return __awaiter(this, void 0, void 0, function* () {
            const book = this.books.find(b => b.id === id);
            if (!book)
                throw new HttpError(404, "Book not found");
            if (book.status !== BookStatus.IN_STOCK) {
                throw new HttpError(400, "Book is not available for picking");
            }
            const pickRecord = {
                readerId,
                readerName: reader,
                pickDate: new Date().toISOString(),
                returnDate: null
            };
            book.pickList.push(pickRecord);
            book.status = BookStatus.ON_HAND;
        });
    }
    returnBook(id) {
        return __awaiter(this, void 0, void 0, function* () {
            const book = this.books.find(b => b.id === id);
            if (!book)
                throw new HttpError(404, "Book not found");
            if (book.status !== BookStatus.ON_HAND) {
                throw new HttpError(400, "Book is not currently picked");
            }
            const activePick = book.pickList.find(pick => pick.returnDate === null);
            if (activePick) {
                activePick.returnDate = new Date().toISOString();
            }
            book.status = BookStatus.IN_STOCK;
        });
    }
    removeBook(id) {
        return __awaiter(this, void 0, void 0, function* () {
            const index = this.books.findIndex(b => b.id === id);
            if (index === -1)
                throw new HttpError(404, "Book not found");
            const [removedBook] = this.books.splice(index, 1);
            removedBook.status = BookStatus.REMOVED;
            return removedBook;
        });
    }
}
export const bookServiceEmbedded = new BookServiceImplEmbedded();
