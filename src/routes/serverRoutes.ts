import express from 'express';
import Server from '../models/Server';

const router = express.Router();

// Middleware للتحقق من تسجيل الدخول
const requireAuth = (req: express.Request, res: express.Response, next: express.NextFunction) => {
    if (!req.session.user) {
        return res.redirect('/auth/login');
    }
    next();
};

// صفحة اختيار الألعاب
router.get('/games', requireAuth, (req, res) => {
    res.render('games', { 
        title: 'اختر لعبتك'
    });
});

// صفحة إعداد سيرفر Minecraft
router.get('/setup/minecraft', requireAuth, (req, res) => {
    res.render('server-setup', {
        title: 'إعداد سيرفر Minecraft',
        game: 'minecraft'
    });
});

// معالجة إنشاء السيرفر - الإصلاح هنا
router.post('/create', requireAuth, async (req, res) => {
    try {
        const { serverName, ram, players, version, mods } = req.body;
        console.log('Creating server with data:', { serverName, ram, players, version, mods });
        
        const server = new Server({
            name: serverName,
            game: 'minecraft',
            owner: req.session.user.id,
            specifications: {
                ram: parseInt(ram),
                players: parseInt(players),
                version,
                mods: mods === 'on'
            },
            expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000) // 30 يوم
        });

        await server.save();
        console.log('Server created with ID:', server._id);
        
        // توجيه إلى صفحة الدفع - التأكد من المسار
        res.redirect(`/payment/server/${server._id}`);
    } catch (error) {
        console.error('Error creating server:', error);
        res.render('server-setup', {
            title: 'إعداد سيرفر Minecraft',
            game: 'minecraft',
            error: 'حدث خطأ أثناء إنشاء السيرفر'
        });
    }
});

// لوحة التحكم
router.get('/dashboard', requireAuth, async (req, res) => {
    try {
        const servers = await Server.find({ owner: req.session.user.id });
        
        res.render('dashboard', {
            title: 'لوحة التحكم',
            servers
        });
    } catch (error) {
        console.error('Error fetching servers:', error);
        res.render('dashboard', {
            title: 'لوحة التحكم',
            servers: [],
            error: 'حدث خطأ في تحميل السيرفرات'
        });
    }
});

// صفحة إدارة سيرفر معين
router.get('/manage/:id', requireAuth, async (req, res) => {
    try {
        const serverId = req.params.id;
        const server = await Server.findById(serverId);
        
        if (!server || server.owner.toString() !== req.session.user.id) {
            return res.redirect('/servers/dashboard');
        }
        
        res.render('server-manage', {
            title: `إدارة ${server.name}`,
            server
        });
    } catch (error) {
        console.error('Error fetching server:', error);
        res.redirect('/servers/dashboard');
    }
});

// تحديث حالة السيرفر
router.post('/:id/status', requireAuth, async (req, res) => {
    try {
        const { status } = req.body;
        const serverId = req.params.id;
        
        const server = await Server.findById(serverId);
        if (!server || server.owner.toString() !== req.session.user.id) {
            return res.status(403).json({ error: 'غير مصرح' });
        }
        
        server.status = status;
        await server.save();
        
        res.json({ success: true, status });
    } catch (error) {
        console.error('Error updating server status:', error);
        res.status(500).json({ error: 'حدث خطأ' });
    }
});

export default router;