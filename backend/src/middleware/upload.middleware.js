import multer from 'multer';
import { ApiError } from '../utils/ApiError.js';
import { MAX_PPT_PDF_BYTES } from '../utils/fileValidation.js';

const storage = multer.memoryStorage();

const upload = multer({
  storage,
  limits: {
    // Allow slightly over 2 MB through Multer so our explicit file validators can distinguish 413 cleanly
    fileSize: MAX_PPT_PDF_BYTES + 1024 * 1024,
    files: 11,
    fields: 30,
    fieldSize: 64 * 1024,
  },
});

const uploadFields = upload.fields([
  { name: 'paymentScreenshots', maxCount: 10 },
  { name: 'paymentScreenshot', maxCount: 1 },
  { name: 'projectPpt', maxCount: 1 },
]);

export function uploadSubmissionFiles(req, res, next) {
  uploadFields(req, res, (err) => {
    if (!err) return next();
    if (err instanceof multer.MulterError) {
      if (err.code === 'LIMIT_FILE_SIZE') {
        return next(new ApiError(413, 'Uploaded file exceeds the maximum allowed size limit'));
      }
      if (err.code === 'LIMIT_UNEXPECTED_FILE') {
        return next(new ApiError(400, `Unexpected file field: ${err.field || 'unknown'}`));
      }
      return next(new ApiError(400, err.message));
    }
    return next(err);
  });
}
