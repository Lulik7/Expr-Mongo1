var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
import mongoose from 'mongoose';
// const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/library_db';
const MONGODB_URI = process.env.MONGODB_URI || "mongodb+srv://lulikartik7_db_user:B0ZMsqAEhEdAHlkd@cluster0.xlta89f.mongodb.net/?appName=Cluster0";
export const connectToDatabase = () => __awaiter(void 0, void 0, void 0, function* () {
    try {
        yield mongoose.connect(MONGODB_URI);
        console.log('Connected to MongoDB successfully');
    }
    catch (error) {
        console.error('MongoDB connection error:', error);
        process.exit(1);
    }
});
export const disconnectFromDatabase = () => __awaiter(void 0, void 0, void 0, function* () {
    yield mongoose.disconnect();
    console.log('Disconnected from MongoDB');
});
