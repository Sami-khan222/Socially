const mongoose = require('mongoose');
const User = require('../models/User');
const Post = require('../models/Post');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const uploadImage = require('../utils/uploadImage');
const { str, assertId, paging } = require('../utils/helpers');
const { shapePost } = require('../utils/serializers');

exports.getUser = asyncHandler(async (req, res) => {
  assertId(req.params.id);
  const user = await User.findById(req.params.id);
  if (!user) throw new ApiError(404, 'User not found');
  const [stats] = await Post.aggregate([
    { $match: { userId: new mongoose.Types.ObjectId(req.params.id) } },
    { $group: { _id: null, postsCount: { $sum: 1 }, likesReceived: { $sum: { $size: '$likes' } } } },
  ]);
  const json = user.toJSON();
  if (String(user._id) !== String(req.user._id)) delete json.email; // email is private to its owner
  res.json({ success: true, data: { user: json, stats: { postsCount: stats?.postsCount || 0, likesReceived: stats?.likesReceived || 0 } } });
});

exports.getUserPosts = asyncHandler(async (req, res) => {
  assertId(req.params.id);
  const { page, limit, skip } = paging(req.query);
  const filter = { userId: req.params.id };
  const [posts, total] = await Promise.all([
    Post.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).populate('userId', 'fullName username profileImage').lean(),
    Post.countDocuments(filter),
  ]);
  res.json({ success: true, data: { posts: posts.map((p) => shapePost(p, req.user._id)), page, total, hasMore: skip + posts.length < total } });
});

// Only ever edits req.user, so one user can never modify another's profile.
exports.updateProfile = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);
  const fullName = req.body.fullName !== undefined ? str(req.body.fullName) : user.fullName;
  const username = req.body.username !== undefined ? str(req.body.username).toLowerCase() : user.username;

  if (fullName.length < 2 || fullName.length > 60) throw new ApiError(400, 'Full name must be 2-60 characters');
  if (!/^[a-z0-9_]{3,20}$/.test(username)) throw new ApiError(400, 'Username must be 3-20 letters, numbers or underscores');
  if (username !== user.username && (await User.findOne({ username }))) throw new ApiError(409, 'This username is taken');

  const renamed = username !== user.username;
  user.fullName = fullName;
  user.username = username;
  if (req.file) user.profileImage = await uploadImage(req.file.buffer, 'socially/avatars');
  await user.save();

  if (renamed) {
    // Likes and comments store the username, so keep them in sync.
    const opts = { arrayFilters: [{ 'x.userId': user._id }] };
    await Promise.all([
      Post.updateMany({ 'likes.userId': user._id }, { $set: { 'likes.$[x].username': username } }, opts),
      Post.updateMany({ 'comments.userId': user._id }, { $set: { 'comments.$[x].username': username } }, opts),
    ]);
  }
  res.json({ success: true, data: { user } });
});
