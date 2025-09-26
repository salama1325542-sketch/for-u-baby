import express from 'express';
import path from 'path';
import session from 'express-session';
import authRoutes from './routes/authRoutes';
import serverRoutes from './routes/serverRoutes';
import paymentRoutes from './routes/paymentRoutes';
import connectDB from './utils/database';

const app = express();
const PORT = process.env.PORT || 3000;

// الاتصال بقاعدة البيانات
connectDB();

// إعدادات Pug
app.set('view engine', 'pug');
app.set('views', path.join(__dirname, 'views'));

// الملفات الثابتة
app.use(express.static(path.join(__dirname, 'public')));
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

// الجلسات
app.use(session({
    secret: 'project-l-secret-key-change-in-production',
    resave: false,
    saveUninitialized: false,
    cookie: { 
        secure: false,
        maxAge: 24 * 60 * 60 * 1000 // 24 ساعة
    }
}));

// middleware لتوفير user لكل الصفحات
app.use((req, res, next) => {
    res.locals.user = req.session.user || null;
    next();
});

// المسارات - تأكد من الترتيب
app.use('/auth', authRoutes);
app.use('/servers', serverRoutes);
app.use('/payment', paymentRoutes); // تأكد من وجود هذا السطر

// الصفحة الرئيسية
app.get('/', (req, res) => {
    res.render('index', { 
        title: 'Project L - Home'
    });
});

// Route for testing - إضافة هذا للتصحيح
app.get('/test-payment', (req, res) => {
    res.send('Test payment route is working!');
});

// تشغيل السيرفر
app.listen(PORT, () => {
    console.log(`🚀 Server running on http://localhost:${PORT}`);
});

export default app;