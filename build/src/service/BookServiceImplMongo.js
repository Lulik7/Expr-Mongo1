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
import { BookModel } from "../model/BookModel.js";
import { generateBookId } from "../utils/tools.js";
export class BookServiceImplMongo {
    addBook(book) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                // Check if book with same ID already exists
                const existingBook = yield BookModel.findOne({ id: book.id });
                if (existingBook) {
                    throw new HttpError(409, `Book with id: ${book.id} already exists`);
                }
                // Create new book document
                const bookDocument = new BookModel({
                    id: book.id || generateBookId(),
                    title: book.title,
                    author: book.author,
                    genre: book.genre,
                    year: book.year,
                    status: book.status,
                    pickList: book.pickList.map(pick => ({
                        readerId: pick.readerId,
                        readerName: pick.readerName,
                        pickDate: new Date(pick.pickDate),
                        returnDate: pick.returnDate ? new Date(pick.returnDate) : null
                    }))
                });
                yield bookDocument.save();
            }
            catch (error) {
                if (error instanceof HttpError) {
                    throw error;
                }
                throw new HttpError(500, `Failed to add book: ${error}`);
            }
        });
    }
    getAllBooks() {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const books = yield BookModel.find().sort({ createdAt: -1 });
                return books.map(this.mapToBook);
            }
            catch (error) {
                throw new HttpError(500, `Failed to fetch books: ${error}`);
            }
        });
    }
    getBookByAuthor(author) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                // Case-insensitive search
                const books = yield BookModel.find({
                    author: { $regex: author, $options: 'i' }
                }).sort({ title: 1 });
                return books.map(this.mapToBook);
            }
            catch (error) {
                throw new HttpError(500, `Failed to search books by author: ${error}`);
            }
        });
    }
    pickBook(id, reader, readerId) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const book = yield BookModel.findOne({ id });
                if (!book) {
                    throw new HttpError(404, "Book not found");
                }
                if (book.status !== BookStatus.IN_STOCK) {
                    throw new HttpError(400, "Book is not available for picking");
                }
                const pickRecord = {
                    readerId,
                    readerName: reader,
                    pickDate: new Date(),
                    returnDate: null
                };
                book.pickList.push(pickRecord);
                book.status = BookStatus.ON_HAND;
                yield book.save();
            }
            catch (error) {
                if (error instanceof HttpError) {
                    throw error;
                }
                throw new HttpError(500, `Failed to pick book: ${error}`);
            }
        });
    }
    returnBook(id) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const book = yield BookModel.findOne({ id });
                if (!book) {
                    throw new HttpError(404, "Book not found");
                }
                if (book.status !== BookStatus.ON_HAND) {
                    throw new HttpError(400, "Book is not currently picked");
                }
                // Find the active pick record (without return date)
                const activePick = book.pickList.find(pick => pick.returnDate === null);
                if (activePick) {
                    activePick.returnDate = new Date();
                }
                book.status = BookStatus.IN_STOCK;
                yield book.save();
            }
            catch (error) {
                if (error instanceof HttpError) {
                    throw error;
                }
                throw new HttpError(500, `Failed to return book: ${error}`);
            }
        });
    }
    removeBook(id) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const book = yield BookModel.findOne({ id });
                if (!book) {
                    throw new HttpError(404, "Book not found");
                }
                // Soft delete by changing status
                book.status = BookStatus.REMOVED;
                yield book.save();
                return this.mapToBook(book);
            }
            catch (error) {
                if (error instanceof HttpError) {
                    throw error;
                }
                throw new HttpError(500, `Failed to remove book: ${error}`);
            }
        });
    }
    // Helper method to convert MongoDB document to Book model
    mapToBook(bookDoc) {
        return {
            id: bookDoc.id,
            title: bookDoc.title,
            author: bookDoc.author,
            genre: bookDoc.genre,
            year: bookDoc.year,
            status: bookDoc.status,
            pickList: bookDoc.pickList.map(pick => ({
                readerId: pick.readerId,
                readerName: pick.readerName,
                pickDate: pick.pickDate.toISOString(),
                returnDate: pick.returnDate ? pick.returnDate.toISOString() : null
            }))
        };
    }
}
export const bookServiceMongo = new BookServiceImplMongo();
