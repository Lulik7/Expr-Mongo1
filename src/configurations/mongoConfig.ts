import mongoose from 'mongoose';

// const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/library_db';
const MONGODB_URI = process.env.MONGODB_URI || "mongodb+srv://lulikartik7_db_user:B0ZMsqAEhEdAHlkd@cluster0.xlta89f.mongodb.net/?appName=Cluster0";

export const connectToDatabase = async (): Promise<void> => {
    try {
        await mongoose.connect(MONGODB_URI);
        console.log('Connected to MongoDB successfully');
    } catch (error) {
        console.error('MongoDB connection error:', error);
        process.exit(1);
    }
};

export const disconnectFromDatabase = async (): Promise<void> => {
    await mongoose.disconnect();
    console.log('Disconnected from MongoDB');
};

