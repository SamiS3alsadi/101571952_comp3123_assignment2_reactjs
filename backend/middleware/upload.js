const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const multer = require('multer');
const AppError = require('../utils/AppError');

const UPLOAD_DIR = path.resolve(process.env.UPLOAD_DIR || 'uploads');
fs.mkdirSync(UPLOAD_DIR, { recursive: true });

const MAX_SIZE = 2 * 1024 * 1024; // 2 MB

// Allowed image types and the extension we save them with.
const TYPES = { 'image/jpeg': '.jpg', 'image/png': '.png', 'image/webp': '.webp' };

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, UPLOAD_DIR),
  // The original file name is never used. A random name is safe and unique (no path traversal).
  filename: (req, file, cb) => cb(null, crypto.randomUUID() + TYPES[file.mimetype]),
});

const uploader = multer({
  storage,
  limits: { fileSize: MAX_SIZE, files: 1 },
  fileFilter: (req, file, cb) => {
    if (!TYPES[file.mimetype]) return cb(new AppError(400, 'Invalid file type. Only JPEG, PNG or WebP images are allowed'));
    cb(null, true);
  },
}).single('profile_picture');

// The browser decides the mimetype, so we also check the first bytes of the saved file.
function looksLikeImage(filePath) {
  const b = Buffer.alloc(12);
  const fd = fs.openSync(filePath, 'r');
  fs.readSync(fd, b, 0, 12, 0);
  fs.closeSync(fd);
  const jpeg = b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff;
  const png = b.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]));
  const webp = b.toString('ascii', 0, 4) === 'RIFF' && b.toString('ascii', 8, 12) === 'WEBP';
  return jpeg || png || webp;
}

// Deletes a stored picture. Accepts the value saved in MongoDB ("/uploads/<name>").
function removePicture(storedPath) {
  if (!storedPath) return;
  // basename() guarantees we can only delete inside the uploads folder.
  fs.unlink(path.join(UPLOAD_DIR, path.basename(storedPath)), () => {});
}

// Handles an optional "profile_picture" file in a multipart/form-data request.
function uploadPicture(req, res, next) {
  uploader(req, res, (err) => {
    if (err instanceof multer.MulterError) {
      const message = err.code === 'LIMIT_FILE_SIZE' ? 'File is too large. Maximum size is 2 MB' : 'Invalid file upload';
      return next(new AppError(400, message));
    }
    if (err) return next(err);
    if (req.file && !looksLikeImage(req.file.path)) {
      removePicture(req.file.filename);
      req.file = undefined;
      return next(new AppError(400, 'Invalid file type. Only JPEG, PNG or WebP images are allowed'));
    }
    next();
  });
}

module.exports = { uploadPicture, removePicture, UPLOAD_DIR };
