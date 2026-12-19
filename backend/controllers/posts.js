const Post = require('../models/Post');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const uploadImage = require('../utils/uploadImage');
const { str, escapeRegex, assertId, paging } = require('../utils/helpers');
const { shapePost, shapeComment } = require('../utils/serializers');

const AUTHOR = 'fullName username profileImage';

const getOr404 = async (id) => {
  assertId(id);
  const post = await Post.findById(id).populate('userId', AUTHOR);
  if (!post) throw new ApiError(404, 'Post not found');
  return post;
};

exports.createPost = asyncHandler(async (req, res) => {
  const text = str(req.body.text);
  if (!text && !req.file) throw new ApiError(400, 'Write something or add an image to post');
  if (text.length > 500) throw new ApiError(400, 'Posts can be up to 500 characters');
  const image = req.file ? await uploadImage(req.file.buffer) : '';
  const post = await Post.create({ userId: req.user._id, text, image });
  await post.populate('userId', AUTHOR);
  res.status(201).json({ success: true, data: { post: shapePost(post, req.user._id) } });
});

exports.listPosts = asyncHandler(async (req, res) => {
  const { page, limit, skip } = paging(req.query);
  const q = str(req.query.q);
  const filter = q ? { text: { $regex: escapeRegex(q.slice(0, 80)), $options: 'i' } } : {};
  const [posts, total] = await Promise.all([
    Post.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).populate('userId', AUTHOR).lean(),
    Post.countDocuments(filter),
  ]);
  res.json({
    success: true,
    data: { posts: posts.map((p) => shapePost(p, req.user._id)), page, total, hasMore: skip + posts.length < total },
  });
});

exports.getPost = asyncHandler(async (req, res) => {
  const post = await getOr404(req.params.id);
  res.json({ success: true, data: { post: shapePost(post, req.user._id) } });
});

exports.updatePost = asyncHandler(async (req, res) => {
  const post = await getOr404(req.params.id);
  if (String(post.userId._id) !== String(req.user._id)) throw new ApiError(403, 'You can only edit your own posts');
  const text = str(req.body.text);
  if (text.length > 500) throw new ApiError(400, 'Posts can be up to 500 characters');
  if (!text && !post.image) throw new ApiError(400, 'A post needs text or an image');
  post.text = text;
  await post.save();
  res.json({ success: true, data: { post: shapePost(post, req.user._id) } });
});

exports.deletePost = asyncHandler(async (req, res) => {
  const post = await getOr404(req.params.id);
  if (String(post.userId._id) !== String(req.user._id)) throw new ApiError(403, 'You can only delete your own posts');
  await post.deleteOne();
  res.json({ success: true, message: 'Post deleted' });
});

// Atomic: the filter only matches when this user has NOT liked yet, so duplicates are impossible.
exports.likePost = asyncHandler(async (req, res) => {
  assertId(req.params.id);
  const me = req.user;
  let post = await Post.findOneAndUpdate(
    { _id: req.params.id, 'likes.userId': { $ne: me._id } },
    { $push: { likes: { userId: me._id, username: me.username } } },
    { new: true }
  ).populate('userId', AUTHOR);
  if (!post) post = await getOr404(req.params.id); // already liked (idempotent) or missing (404)
  res.json({ success: true, data: { post: shapePost(post, me._id) } });
});

exports.unlikePost = asyncHandler(async (req, res) => {
  assertId(req.params.id);
  const post = await Post.findByIdAndUpdate(req.params.id, { $pull: { likes: { userId: req.user._id } } }, { new: true }).populate('userId', AUTHOR);
  if (!post) throw new ApiError(404, 'Post not found');
  res.json({ success: true, data: { post: shapePost(post, req.user._id) } });
});

exports.addComment = asyncHandler(async (req, res) => {
  assertId(req.params.id);
  const text = str(req.body.text);
  if (!text) throw new ApiError(400, 'Comment cannot be empty');
  if (text.length > 300) throw new ApiError(400, 'Comments can be up to 300 characters');
  const post = await Post.findByIdAndUpdate(
    req.params.id,
    { $push: { comments: { userId: req.user._id, username: req.user.username, text } } },
    { new: true }
  );
  if (!post) throw new ApiError(404, 'Post not found');
  const c = post.comments[post.comments.length - 1];
  const comment = shapeComment({ ...c.toObject(), userId: req.user });
  res.status(201).json({ success: true, data: { comment, commentCount: post.comments.length } });
});

exports.getComments = asyncHandler(async (req, res) => {
  assertId(req.params.id);
  const post = await Post.findById(req.params.id).select('comments').populate('comments.userId', AUTHOR).lean();
  if (!post) throw new ApiError(404, 'Post not found');
  const comments = post.comments.map(shapeComment).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  res.json({ success: true, data: { comments, commentCount: comments.length } });
});
