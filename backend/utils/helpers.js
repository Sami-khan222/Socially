const mongoose = require('mongoose');
const ApiError = require('./ApiError');

// Accept only plain strings: this also blocks NoSQL operator injection ({ "$gt": "" }).
const str = (v) => (typeof v === 'string' ? v.trim() : '');
const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const assertId = (id) => {
  if (!mongoose.isValidObjectId(id)) throw new ApiError(400, 'Invalid id');
};
const paging = (q) => {
  const page = Math.max(parseInt(q.page, 10) || 1, 1);
  const limit = Math.min(Math.max(parseInt(q.limit, 10) || 10, 1), 20);
  return { page, limit, skip: (page - 1) * limit };
};
module.exports = { str, escapeRegex, assertId, paging };
