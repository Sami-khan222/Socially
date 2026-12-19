const router = require('express').Router();
const { rateLimit } = require('express-rate-limit');
const { register, login, logout, me } = require('../controllers/auth');
const { protect } = require('../middleware/auth');

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many attempts. Try again in a few minutes.' },
});

router.post('/register', limiter, register);
router.post('/login', limiter, login);
router.post('/logout', logout);
router.get('/me', protect, me);

module.exports = router;
