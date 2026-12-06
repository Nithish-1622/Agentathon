import { getSupabaseAdmin } from '../config/supabase.js';
import { env } from '../config/env.js';
import { ApiError } from '../utils/ApiError.js';
import { assertSafeStoragePath, sanitizeStorageFilename } from '../utils/fileValidation.js';
import { logger } from '../utils/logger.js';

export const BUCKET_SCREENSHOTS = 'payment-screenshots';
export const BUCKET_PRESENTATIONS = 'project-presentations';

export function createStorageService({ getClient = getSupabaseAdmin, config = env } = {}) {
  return {
    async uploadSubmissionFiles({ teamUuid, screenshot, pptPdf }) {
      const supabase = getClient();
      const uploadedObjects = [];

      const screenshotName = sanitizeStorageFilename(screenshot.originalname, screenshot.extension);
      const screenshotPath = `${teamUuid}/${screenshotName}`;

      const pptName = sanitizeStorageFilename(pptPdf.originalname, '.pdf');
      const pptPath = `${teamUuid}/${pptName}`;

      try {
        const { error: shotErr } = await supabase.storage
          .from(BUCKET_SCREENSHOTS)
          .upload(screenshotPath, screenshot.buffer, {
            contentType: screenshot.contentType,
            upsert: false,
          });

        if (shotErr) {
          throw new ApiError(500, 'Failed to upload payment screenshot to private storage');
        }
        uploadedObjects.push({ bucket: BUCKET_SCREENSHOTS, path: screenshotPath });

        const { error: pptErr } = await supabase.storage
          .from(BUCKET_PRESENTATIONS)
          .upload(pptPath, pptPdf.buffer, {
            contentType: pptPdf.contentType,
            upsert: false,
          });

        if (pptErr) {
          throw new ApiError(500, 'Failed to upload project PDF to private storage');
        }
        uploadedObjects.push({ bucket: BUCKET_PRESENTATIONS, path: pptPath });

        return {
          paymentScreenshotPath: screenshotPath,
          pptPdfPath: pptPath,
        };
      } catch (err) {
        await this.cleanupUploadedObjects(uploadedObjects);
        throw err;
      }
    },

    async cleanupUploadedObjects(objects) {
      if (!Array.isArray(objects) || objects.length === 0) return;
      const supabase = getClient();
      for (const obj of objects) {
        try {
          await supabase.storage.from(obj.bucket).remove([obj.path]);
        } catch (cleanupErr) {
          logger.error('Failed to clean up storage object after rollback', {
            bucket: obj.bucket,
            path: obj.path,
            error: cleanupErr,
          });
        }
      }
    },

    async createSignedTeamFileUrls({ paymentScreenshotPath, pptPdfPath, expiresInSeconds }) {
      const supabase = getClient();
      const ttl = expiresInSeconds || config.SIGNED_URL_EXPIRY_SECONDS || 300;
      const safeShotPath = assertSafeStoragePath(paymentScreenshotPath);
      const safePdfPath = assertSafeStoragePath(pptPdfPath);

      const [shotRes, pdfRes] = await Promise.all([
        supabase.storage.from(BUCKET_SCREENSHOTS).createSignedUrl(safeShotPath, ttl),
        supabase.storage.from(BUCKET_PRESENTATIONS).createSignedUrl(safePdfPath, ttl),
      ]);

      if (shotRes.error || !shotRes.data?.signedUrl) {
        throw new ApiError(500, 'Failed to generate signed URL for payment screenshot');
      }
      if (pdfRes.error || !pdfRes.data?.signedUrl) {
        throw new ApiError(500, 'Failed to generate signed URL for project presentation');
      }

      return {
        paymentScreenshotUrl: shotRes.data.signedUrl,
        pptPdfUrl: pdfRes.data.signedUrl,
        expiresInSeconds: ttl,
      };
    },
  };
}

export const storageService = createStorageService();
