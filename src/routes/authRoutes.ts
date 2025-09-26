import express from 'express';
import bcrypt from 'bcryptjs';
import User from '../models/User';

const router = express.Router();

// صفحة التسجيل
router.get('/register', (req, res) => {
    res.render('register', { 
        title: 'إنشاء حساب جديد',
        error: null 
    });
});

// معالجة التسجيل
router.post('/register', async (req, res) => {
    try {
        const { username, email, password } = req.body;
        
        // التحقق من وجود المستخدم مسبقاً
        const existingUser = await User.findOne({ 
            $or: [{ email }, { username }] 
        });
        
        if (existingUser) {
            return res.render('register', {
                title: 'إنشاء حساب جديد',
                error: 'اسم المستخدم أو البريد الإلكتروني موجود مسبقاً'
            });
        }
        
        const hashedPassword = await bcrypt.hash(password, 12);
        const user = new User({
            username,
            email,
            password: hashedPassword
        });
        
        await user.save();
        
        // حفظ بيانات المستخدم في الجلسة
        req.session.user = { 
            id: user._id.toString(), 
            username: user.username,
            email: user.email,
            tokens: user.tokens
        };
        
        res.redirect('/servers/games');
    } catch (error) {
        console.error('Error in registration:', error);
        res.render('register', { 
            title: 'إنشاء حساب جديد',
            error: 'حدث خطأ أثناء إنشاء الحساب' 
        });
    }
});

// صفحة تسجيل الدخول
router.get('/login', (req, res) => {
    res.render('login', { 
        title: 'تسجيل الدخول',
        error: null 
    });
});

// معالجة الدخول
router.post('/login', async (req, res) => {
    try {
        const { email, password } = req.body;
        const user = await User.findOne({ email });
        
        if (user && await bcrypt.compare(password, user.password)) {
            req.session.user = { 
                id: user._id.toString(), 
                username: user.username,
                email: user.email,
                tokens: user.tokens
            };
            res.redirect('/servers/dashboard');
        } else {
            res.render('login', { 
                title: 'تسجيل الدخول',
                error: 'البريد الإلكتروني أو كلمة المرور غير صحيحة' 
            });
        }
    } catch (error) {
        console.error('Error in login:', error);
        res.render('login', { 
            title: 'تسجيل الدخول',
            error: 'حدث خطأ أثناء تسجيل الدخول' 
        });
    }
});

// تسجيل الخروج
router.get('/logout', (req, res) => {
    req.session.destroy((err) => {
        if (err) {
            console.error('Error destroying session:', err);
        }
        res.redirect('/');
    });
});

export default router;