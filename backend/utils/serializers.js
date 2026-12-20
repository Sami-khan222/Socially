const author = (u) =>
  u && u._id ? { id: String(u._id), fullName: u.fullName, username: u.username, profileImage: u.profileImage || '' } : null;

const shapePost = (p, meId) => {
  const likes = p.likes || [];
  const comments = p.comments || [];
  return {
    id: String(p._id),
    text: p.text || '',
    image: p.image || '',
    createdAt: p.createdAt,
    updatedAt: p.updatedAt,
    author: author(p.userId),
    likes: likes.map((l) => ({ userId: String(l.userId), username: l.username })),
    likeCount: likes.length,
    likedByMe: likes.some((l) => String(l.userId) === String(meId)),
    commentCount: comments.length,
  };
};

const shapeComment = (c) => ({
  id: String(c._id),
  userId: String(c.userId?._id || c.userId),
  username: c.username,
  text: c.text,
  createdAt: c.createdAt,
  author: c.userId && c.userId._id ? author(c.userId) : null,
});

module.exports = { shapePost, shapeComment, author };
