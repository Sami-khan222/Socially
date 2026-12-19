const cloudinary = require('../config/cloudinary');
const ApiError = require('./ApiError');

module.exports = function uploadImage(buffer, folder = 'socially') {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { folder, resource_type: 'image', transformation: [{ width: 1600, crop: 'limit' }, { quality: 'auto', fetch_format: 'auto' }] },
      (err, result) => (err ? reject(new ApiError(502, 'Image upload failed. Please try again.')) : resolve(result.secure_url))
    );
    stream.end(buffer);
  });
};
