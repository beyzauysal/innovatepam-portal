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
    'image/webp',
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

const upload = multer({ 
  storage, 
  fileFilter, 
  limits: { fileSize: FIVE_MB, files: 3 } 
});

// Single-file upload for backward compatibility (Phase 2)
const uploadSingle = upload.single('attachment');

// Multiple files upload for Phase 3 (1-3 files, field name: attachments)
const uploadMultiple = upload.array('attachments', 3);

// Combined middleware: handles both 'attachment' (Phase 2) and 'attachments' (Phase 3) fields
// Uses upload.fields to accept both field names
const uploadFields = upload.fields([
  { name: 'attachment', maxCount: 1 },
  { name: 'attachments', maxCount: 3 },
]);

// Normalize the fields response to req.file or req.files
const uploadCombined = (req, res, next) => {
  uploadFields(req, res, (err) => {
    if (err) {
      return next(err);
    }

    // Normalize: convert fields to req.file or req.files for consistency with controller
    if (req.files && req.files.attachment && req.files.attachment.length > 0) {
      // Phase 2: single file via 'attachment' field
      req.file = req.files.attachment[0];
    } else if (req.files && req.files.attachments && req.files.attachments.length > 0) {
      // Phase 3: multiple files via 'attachments' field
      req.files = req.files.attachments;
    }

    next();
  });
};

module.exports = { uploadSingle, uploadMultiple, uploadCombined };
