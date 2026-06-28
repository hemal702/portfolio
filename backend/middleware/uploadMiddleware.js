const multer = require('multer');

// Configure multer storage
// For Cloudinary, we just need memory storage to buffer the file before uploading
const storage = multer.memoryStorage();

// File filter (accept images and videos)
const fileFilter = (req, file, cb) => {
  if (file.mimetype.startsWith('image/') || file.mimetype.startsWith('video/')) {
    cb(null, true);
  } else {
    cb(new Error('Invalid file type! Please upload only images or videos.'), false);
  }
};

const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 50 * 1024 * 1024, // 50MB limit to accommodate videos
  },
});

module.exports = upload;
