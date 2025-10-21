const multer = require('multer');
const path = require('path');
const { AppError } = require('./errorHandler');

// Configure multer for file uploads
const storage = multer.memoryStorage(); // Store files in memory for processing

// File filter function
const fileFilter = (req, file, cb) => {
  // Get allowed file types from environment or use defaults
  const allowedTypes = (process.env.ALLOWED_FILE_TYPES || 'pdf,doc,docx,jpg,jpeg,png').split(',');
  const fileExtension = path.extname(file.originalname).toLowerCase().slice(1);
  
  if (allowedTypes.includes(fileExtension)) {
    cb(null, true);
  } else {
    cb(new AppError(`File type .${fileExtension} is not allowed. Allowed types: ${allowedTypes.join(', ')}`, 400), false);
  }
};

// Configure multer
const upload = multer({
  storage: storage,
  limits: {
    fileSize: parseInt(process.env.MAX_FILE_SIZE) || 10 * 1024 * 1024, // 10MB default
    files: 5 // Maximum 5 files per request
  },
  fileFilter: fileFilter
});

// Middleware for single file upload
const uploadSingle = (fieldName) => {
  return (req, res, next) => {
    const singleUpload = upload.single(fieldName);
    
    singleUpload(req, res, (err) => {
      if (err) {
        if (err instanceof multer.MulterError) {
          switch (err.code) {
            case 'LIMIT_FILE_SIZE':
              return next(new AppError('File size too large', 400));
            case 'LIMIT_FILE_COUNT':
              return next(new AppError('Too many files', 400));
            case 'LIMIT_UNEXPECTED_FILE':
              return next(new AppError(`Unexpected file field: ${err.field}`, 400));
            default:
              return next(new AppError('File upload error', 400));
          }
        }
        return next(err);
      }
      next();
    });
  };
};

// Middleware for multiple file upload
const uploadMultiple = (fieldName, maxCount = 5) => {
  return (req, res, next) => {
    const multipleUpload = upload.array(fieldName, maxCount);
    
    multipleUpload(req, res, (err) => {
      if (err) {
        if (err instanceof multer.MulterError) {
          switch (err.code) {
            case 'LIMIT_FILE_SIZE':
              return next(new AppError('File size too large', 400));
            case 'LIMIT_FILE_COUNT':
              return next(new AppError(`Too many files. Maximum allowed: ${maxCount}`, 400));
            case 'LIMIT_UNEXPECTED_FILE':
              return next(new AppError(`Unexpected file field: ${err.field}`, 400));
            default:
              return next(new AppError('File upload error', 400));
          }
        }
        return next(err);
      }
      next();
    });
  };
};

// Middleware for mixed file upload (multiple fields)
const uploadFields = (fields) => {
  return (req, res, next) => {
    const fieldsUpload = upload.fields(fields);
    
    fieldsUpload(req, res, (err) => {
      if (err) {
        if (err instanceof multer.MulterError) {
          switch (err.code) {
            case 'LIMIT_FILE_SIZE':
              return next(new AppError('File size too large', 400));
            case 'LIMIT_FILE_COUNT':
              return next(new AppError('Too many files', 400));
            case 'LIMIT_UNEXPECTED_FILE':
              return next(new AppError(`Unexpected file field: ${err.field}`, 400));
            default:
              return next(new AppError('File upload error', 400));
          }
        }
        return next(err);
      }
      next();
    });
  };
};

// Validate file type for specific use cases
const validateFileType = (allowedTypes) => {
  return (req, res, next) => {
    if (!req.file && !req.files) {
      return next();
    }
    
    const files = req.files ? (Array.isArray(req.files) ? req.files : Object.values(req.files).flat()) : [req.file];
    
    for (const file of files) {
      if (file) {
        const fileExtension = path.extname(file.originalname).toLowerCase().slice(1);
        if (!allowedTypes.includes(fileExtension)) {
          return next(new AppError(`File type .${fileExtension} is not allowed for this operation. Allowed types: ${allowedTypes.join(', ')}`, 400));
        }
      }
    }
    
    next();
  };
};

// Specific upload configurations
const uploadResume = uploadSingle('resume');
const uploadAvatar = uploadSingle('avatar');
const uploadLogo = uploadSingle('logo');
const uploadDocuments = uploadMultiple('documents', 10);
const uploadCertificates = uploadMultiple('certificates', 5);

module.exports = {
  upload,
  uploadSingle,
  uploadMultiple,
  uploadFields,
  validateFileType,
  uploadResume,
  uploadAvatar,
  uploadLogo,
  uploadDocuments,
  uploadCertificates
};