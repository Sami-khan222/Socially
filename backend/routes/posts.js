const router = require('express').Router();
const c = require('../controllers/posts');
const { protect } = require('../middleware/auth');
const upload = require('../middleware/upload');

router.use(protect);
router.route('/').get(c.listPosts).post(upload.single('image'), c.createPost);
router.route('/:id').get(c.getPost).put(c.updatePost).delete(c.deletePost);
router.route('/:id/like').post(c.likePost).delete(c.unlikePost);
router.route('/:id/comments').get(c.getComments).post(c.addComment);

module.exports = router;
