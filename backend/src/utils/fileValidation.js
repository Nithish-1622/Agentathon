import crypto from 'crypto';
import path from 'path';
import { ApiError } from './ApiError.js';

export const MAX_SCREENSHOT_BYTES = 1048576; // 1 MB inclusive
export const MAX_PPT_PDF_BYTES = 2097152; // Strictly < 2 MB

const ALLOWED_SCREENSHOT_EXTENSIONS = new Set(['.jpg', '.jpeg', '.png']);
const ALLOWED_SCREENSHOT_MIMES = new Set(['image/jpeg', 'image/jpg', 'image/png']);

const ALLOWED_PDF_EXTENSIONS = new Set(['.pdf']);
const ALLOWED_PDF_MIMES = new Set(['application/pdf', 'application/x-pdf']);

export function isJpegBuffer(buffer) {
  return (
    Buffer.isBuffer(buffer) &&
    buffer.length >= 3 &&
    buffer[0] === 0xff &&
    buffer[1] === 0xd8 &&
    buffer[2] === 0xff
  );
}

export function isPngBuffer(buffer) {
  return (
    Buffer.isBuffer(buffer) &&
    buffer.length >= 8 &&
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47 &&
    buffer[4] === 0x0d &&
    buffer[5] === 0x0a &&
    buffer[6] === 0x1a &&
    buffer[7] === 0x0a
  );
}

export function isPdfBuffer(buffer) {
  return (
    Buffer.isBuffer(buffer) &&
    buffer.length >= 5 &&
    buffer.subarray(0, 5).toString('ascii') === '%PDF-'
  );
}

export function sanitizeStorageFilename(originalName, fallbackExt) {
  const base = path.basename(String(originalName || 'file'));
  const ext = path.extname(base).toLowerCase() || fallbackExt;
  const stem = path
    .basename(base, ext)
    .replace(/[^a-zA-Z0-9_-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40);
  const safeStem = stem || 'upload';
  const uniqueId = crypto.randomUUID();
  return `${uniqueId}-${safeStem}${ext}`;
}

export function assertSafeStoragePath(storagePath) {
  if (
    typeof storagePath !== 'string' ||
    storagePath.length === 0 ||
    storagePath.includes('..') ||
    storagePath.startsWith('/') ||
    storagePath.includes('\\') ||
    storagePath.includes('\0')
  ) {
    throw new ApiError(400, 'Invalid storage file path');
  }
  return storagePath;
}

export function validatePaymentScreenshotFile(file) {
  if (!file || !Buffer.isBuffer(file.buffer) || file.size === 0) {
    throw new ApiError(422, 'Validation failed', [
      { field: 'paymentScreenshot', message: 'Payment screenshot is required' },
    ]);
  }

  if (file.size > MAX_SCREENSHOT_BYTES) {
    throw new ApiError(413, 'Payment screenshot must not exceed 1 MB (1,048,576 bytes)', [
      { field: 'paymentScreenshot', message: 'Payment screenshot must not exceed 1 MB' },
    ]);
  }

  const ext = path.extname(String(file.originalname || '')).toLowerCase();
  const mime = String(file.mimetype || '').toLowerCase();

  if (!ALLOWED_SCREENSHOT_EXTENSIONS.has(ext) || !ALLOWED_SCREENSHOT_MIMES.has(mime)) {
    throw new ApiError(415, 'Unsupported payment screenshot format. Only JPG, JPEG, and PNG are allowed.', [
      { field: 'paymentScreenshot', message: 'Only JPG, JPEG, and PNG files are allowed' },
    ]);
  }

  const isJpg = isJpegBuffer(file.buffer);
  const isPng = isPngBuffer(file.buffer);

  if ((ext === '.png' && !isPng) || ((ext === '.jpg' || ext === '.jpeg') && !isJpg)) {
    throw new ApiError(415, 'File extension and actual image content do not match', [
      { field: 'paymentScreenshot', message: 'File content does not match the declared image extension' },
    ]);
  }

  if (!isJpg && !isPng) {
    throw new ApiError(415, 'Invalid payment screenshot file signature', [
      { field: 'paymentScreenshot', message: 'Uploaded file is not a valid JPG or PNG image' },
    ]);
  }

  return {
    contentType: isPng ? 'image/png' : 'image/jpeg',
    extension: isPng ? '.png' : '.jpg',
    size: file.size,
  };
}

export function validateProjectPptFile(file) {
  if (!file || !Buffer.isBuffer(file.buffer) || file.size === 0) {
    throw new ApiError(422, 'Validation failed', [
      { field: 'projectPpt', message: 'Project PPT PDF is required' },
    ]);
  }

  if (file.size >= MAX_PPT_PDF_BYTES) {
    throw new ApiError(413, 'Project PPT PDF must be strictly less than 2 MB (2,097,152 bytes)', [
      { field: 'projectPpt', message: 'Project PPT PDF must be strictly less than 2 MB' },
    ]);
  }

  const ext = path.extname(String(file.originalname || '')).toLowerCase();
  const mime = String(file.mimetype || '').toLowerCase();

  if (!ALLOWED_PDF_EXTENSIONS.has(ext) || !ALLOWED_PDF_MIMES.has(mime)) {
    throw new ApiError(415, 'Unsupported project presentation format. Only PDF files are allowed.', [
      { field: 'projectPpt', message: 'Only PDF files are allowed' },
    ]);
  }

  if (!isPdfBuffer(file.buffer)) {
    throw new ApiError(415, 'Invalid PDF file signature. Please upload a valid PDF document.', [
      { field: 'projectPpt', message: 'File content does not match a valid PDF signature' },
    ]);
  }

  return {
    contentType: 'application/pdf',
    extension: '.pdf',
    size: file.size,
  };
}
