const router = require('express').Router();
const c = require('../controllers/users');
const { protect } = require('../middleware/auth');
const upload = require('../middleware/upload');

router.use(protect);
router.put('/profile', upload.single('profileImage'), c.updateProfile);
router.get('/:id/posts', c.getUserPosts);
router.get('/:id', c.getUser);

module.exports = router;
