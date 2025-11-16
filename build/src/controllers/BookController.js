var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
// import {bookServiceEmbedded} from "../service/BookServiceImplEmbedded.js";
import { bookServiceMongo } from "../service/BookServiceImplMongo.js";
import { BookGenres } from "../model/book.js";
import { convertBookDtoToBook } from "../utils/tools.js";
import { bookSchema } from "../joiSchemas/bookSchema.js";
import { HttpError } from "../errorHandler/HttpError.js";
export class BookController {
    constructor() {
        // Switching to MongoDB service
        this.service = bookServiceMongo;
        // Fix context loss - use arrow functions for all methods
        this.addBook = (req, res) => __awaiter(this, void 0, void 0, function* () {
            const dto = req.body;
            // Joi validation
            const { error } = bookSchema.validate(dto);
            if (error)
                throw new HttpError(400, error.message);
            const book = convertBookDtoToBook(dto);
            yield this.service.addBook(book);
            res.status(201).json({ message: "Book successfully added", book });
        });
        this.getAllBooks = (req, res) => __awaiter(this, void 0, void 0, function* () {
            const result = yield this.service.getAllBooks();
            res.status(200).json(result);
        });
        this.getBookById = (req, res) => __awaiter(this, void 0, void 0, function* () {
            const { id } = req.params;
            const books = yield this.service.getAllBooks();
            const book = books.find(b => b.id === id);
            if (!book)
                throw new HttpError(404, "Book not found");
            res.json(book);
        });
        this.getBooksByAuthor = (req, res) => __awaiter(this, void 0, void 0, function* () {
            const { author } = req.query;
            if (!author)
                throw new HttpError(400, "Author parameter is required");
            const result = yield this.service.getBookByAuthor(author);
            res.json(result);
        });
        this.removeBook = (req, res) => __awaiter(this, void 0, void 0, function* () {
            const { id } = req.params;
            const removedBook = yield this.service.removeBook(id);
            res.json({ message: "Book removed successfully", book: removedBook });
        });
        this.pickBook = (req, res) => __awaiter(this, void 0, void 0, function* () {
            const { id } = req.params;
            const { reader, readerId } = req.body;
            if (!reader || !readerId) {
                throw new HttpError(400, "Reader name and ID are required");
            }
            yield this.service.pickBook(id, reader, readerId);
            res.json({ message: "Book picked successfully" });
        });
        this.returnBook = (req, res) => __awaiter(this, void 0, void 0, function* () {
            const { id } = req.params;
            yield this.service.returnBook(id);
            res.json({ message: "Book returned successfully" });
        });
        this.updateBook = (req, res) => __awaiter(this, void 0, void 0, function* () {
            const { id } = req.params;
            const updateData = req.body;
            const { error } = bookSchema.validate(updateData);
            if (error)
                throw new HttpError(400, error.message);
            // For simplicity, we'll remove and re-add with updated data
            const books = yield this.service.getAllBooks();
            const existingBook = books.find(b => b.id === id);
            if (!existingBook)
                throw new HttpError(404, "Book not found");
            const updatedBook = Object.assign(Object.assign({}, existingBook), { title: updateData.title || existingBook.title, author: updateData.author || existingBook.author, genre: updateData.genre ? getGenre(updateData.genre) : existingBook.genre, year: updateData.year || existingBook.year });
            yield this.service.removeBook(id);
            yield this.service.addBook(updatedBook);
            res.json({ message: "Book updated successfully", book: updatedBook });
        });
    }
}
// Helper function (you might want to move this to tools.ts)
function getGenre(genre) {
    const gen = Object.values(BookGenres).find(v => v === genre);
    if (!gen)
        throw new HttpError(400, "Wrong genre");
    return gen;
}
export const bookController = new BookController();
