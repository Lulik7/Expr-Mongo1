import mongoose, { Schema, Document } from 'mongoose';
import { BookGenres, BookStatus } from './book.js';

export interface IBook extends Document {
    id: string;
    title: string;
    author: string;
    genre: BookGenres;
    year: number;
    status: BookStatus;
    pickList: Array<{
        readerId: number;
        readerName: string;
        pickDate: Date;
        returnDate: Date | null;
    }>;
    createdAt: Date;
    updatedAt: Date;
}

const PickRecordSchema = new Schema({
    readerId: { type: Number, required: true },
    readerName: { type: String, required: true },
    pickDate: { type: Date, required: true, default: Date.now },
    returnDate: { type: Date, default: null }
});

const BookSchema = new Schema({
    id: { type: String, required: true, unique: true },
    title: { type: String, required: true },
    author: { type: String, required: true },
    genre: { 
        type: String, 
        required: true, 
        enum: Object.values(BookGenres) 
    },
    year: { type: Number, required: true },
    status: { 
        type: String, 
        required: true, 
        enum: Object.values(BookStatus),
        default: BookStatus.IN_STOCK 
    },
    pickList: [PickRecordSchema]
}, {
    timestamps: true // Adds createdAt and updatedAt automatically
});

// Create index for better search performance
BookSchema.index({ author: 1 });
BookSchema.index({ title: 'text', author: 'text' });

export const BookModel = mongoose.model<IBook>('Book', BookSchema);