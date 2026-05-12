const path = require('path');
const multer = require('multer');
const env = require('../config/env');

const FIVE_MB = 5 * 1024 * 1024;

const storage = multer.diskStorage({
  destination(_req, _file, cb) {
    cb(null, path.resolve(process.cwd(), env.uploadDir));
  },
  filename(_req, file, cb) {
    const unique = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
    const ext = path.extname(file.originalname);
    cb(null, `${unique}${ext}`);
  },
});

const fileFilter = (_req, file, cb) => {
  const ALLOWED_TYPES = [
    'image/jpeg',
    'image/png',
    'image/gif',
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'text/plain',
  ];
  if (ALLOWED_TYPES.includes(file.mimetype)) {
    cb(null, true);
  } else {
    const error = new Error('File type not allowed');
    error.statusCode = 400;
    cb(error);
  }
};

const upload = multer({ storage, fileFilter, limits: { fileSize: FIVE_MB } });

// Single-file field named "attachment" — matches the API contract.
const uploadSingle = upload.single('attachment');

module.exports = { uploadSingle };
