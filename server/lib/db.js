import mongoose from "mongoose";

export const connectDB = async () => {
    try {
        mongoose.connection.on('connected', () => {
            console.log('Database connected');
        });

        mongoose.connection.on('error', (err) => {
            console.error('Database connection error:', err);
        });

        await mongoose.connect(process.env.MONGODB_URI);

    } catch (error) {
        console.error('Error connecting to the database:', error);
        process.exit(1);
    }
};
