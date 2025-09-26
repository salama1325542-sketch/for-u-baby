import express from 'express';
import Server from '../models/Server';
import User from '../models/User';

const router = express.Router();

// Middleware للتحقق من تسجيل الدخول
const requireAuth = (req: express.Request, res: express.Response, next: express.NextFunction) => {
    if (!req.session.user) {
        return res.redirect('/auth/login');
    }
    next();
};

// صفحة الدفع للسيرفر - الإصلاح هنا
router.get('/server/:serverId', requireAuth, async (req, res) => {
    try {
        const serverId = req.params.serverId;
        console.log('Server ID from URL:', serverId); // للتصحيح
        
        const server = await Server.findById(serverId);
        console.log('Found server:', server); // للتصحيح

        if (!server) {
            console.log('Server not found');
            return res.redirect('/servers/dashboard');
        }

        // التحقق من أن المستخدم هو صاحب السيرفر
        if (server.owner.toString() !== req.session.user.id) {
            console.log('User not owner of server');
            return res.redirect('/servers/dashboard');
        }

        // جلب بيانات المستخدم لمعرفة رصيده
        const user = await User.findById(req.session.user.id);
        console.log('User tokens:', user?.tokens); // للتصحيح

        res.render('payment', {
            title: 'إتمام الدفع',
            server,
            user
        });
    } catch (error) {
        console.error('Error fetching server for payment:', error);
        res.redirect('/servers/dashboard');
    }
});

// معالجة الدفع
router.post('/process', requireAuth, async (req, res) => {
    try {
        const { serverId } = req.body;
        console.log('Processing payment for server:', serverId);
        
        const server = await Server.findById(serverId);

        if (!server) {
            return res.render('payment', {
                title: 'إتمام الدفع',
                error: 'السيرفر غير موجود'
            });
        }

        // التحقق من أن المستخدم هو صاحب السيرفر
        if (server.owner.toString() !== req.session.user.id) {
            return res.render('payment', {
                title: 'إتمام الدفع',
                error: 'غير مصرح'
            });
        }

        // جلب بيانات المستخدم
        const user = await User.findById(req.session.user.id);

        // التحقق من الرصيد (سعر السيرفر 10 tokens)
        if (user.tokens < 10) {
            return res.render('payment', {
                title: 'إتمام الدفع',
                server,
                user,
                error: 'رصيدك غير كافي. يرجى شحن الرصيد أولاً.'
            });
        }

        // خصم التكلفة من رصيد المستخدم
        user.tokens -= 10;
        await user.save();

        // تحديث حالة السيرفر إلى active
        server.status = 'active';
        server.ipAddress = '192.168.1.1'; // IP افتراضي
        server.port = 25565; // Port افتراضي
        await server.save();

        // تحديث بيانات الجلسة
        req.session.user.tokens = user.tokens;

        res.redirect('/servers/dashboard');
    } catch (error) {
        console.error('Error processing payment:', error);
        res.render('payment', {
            title: 'إتمام الدفع',
            error: 'حدث خطأ أثناء معالجة الدفع'
        });
    }
});

// صفحة شحن الرصيد
router.get('/charge', requireAuth, async (req, res) => {
    try {
        const user = await User.findById(req.session.user.id);
        res.render('charge-tokens', {
            title: 'شحن الرصيد',
            user
        });
    } catch (error) {
        console.error('Error fetching user data:', error);
        res.redirect('/servers/dashboard');
    }
});

// معالجة شحن الرصيد
router.post('/charge', requireAuth, async (req, res) => {
    try {
        const { amount } = req.body;
        const tokensToAdd = parseInt(amount);

        if (isNaN(tokensToAdd) || tokensToAdd <= 0) {
            return res.render('charge-tokens', {
                title: 'شحن الرصيد',
                error: 'المبلغ غير صحيح'
            });
        }

        const user = await User.findById(req.session.user.id);
        user.tokens += tokensToAdd;
        await user.save();

        // تحديث بيانات الجلسة
        req.session.user.tokens = user.tokens;

        res.redirect('/servers/dashboard');
    } catch (error) {
        console.error('Error charging tokens:', error);
        res.render('charge-tokens', {
            title: 'شحن الرصيد',
            error: 'حدث خطأ أثناء شحن الرصيد'
        });
    }
});

export default router;