import mongoose from 'mongoose';

const connectDB = async (): Promise<void> => {
    try {
        // استبدل هذا الرابط برابط Atlas الخاص بك
        const mongoURI = process.env.MONGODB_URI || 'mongodb://localhost:27017/project-l';
        
        await mongoose.connect(mongoURI);
        console.log('✅ Connected to MongoDB');
    } catch (error) {
        console.error('❌ MongoDB connection error:', error);
        console.log('💡 حاول تشغيل MongoDB أو استخدم MongoDB Atlas');
        process.exit(1);
    }
};

// حدث الـ event listeners للاتصال
mongoose.connection.on('error', (err) => {
    console.error('❌ MongoDB connection error:', err);
});

mongoose.connection.on('disconnected', () => {
    console.log('🔌 MongoDB disconnected');
});

mongoose.connection.on('connected', () => {
    console.log('✅ MongoDB connected successfully');
});

export default connectDB;