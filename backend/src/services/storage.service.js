import { getSupabaseAdmin } from '../config/supabase.js';
import { env } from '../config/env.js';
import { ApiError } from '../utils/ApiError.js';
import { assertSafeStoragePath, sanitizeStorageFilename } from '../utils/fileValidation.js';
import { logger } from '../utils/logger.js';

export const BUCKET_SCREENSHOTS = 'payment-screenshots';
export const BUCKET_PRESENTATIONS = 'project-presentations';

export function createStorageService({ getClient = getSupabaseAdmin, config = env } = {}) {
  return {
    async uploadSubmissionFiles({ teamUuid, screenshot, screenshots, pptPdf }) {
      const supabase = getClient();
      const uploadedObjects = [];
      const screenshotItems =
        Array.isArray(screenshots) && screenshots.length > 0
          ? screenshots
          : screenshot
            ? [screenshot]
            : [];
      const uploadedScreenshots = [];

      const pptName = sanitizeStorageFilename(pptPdf.originalname, '.pdf');
      const pptPath = `${teamUuid}/${pptName}`;

      try {
        for (let idx = 0; idx < screenshotItems.length; idx += 1) {
          const item = screenshotItems[idx];
          const screenshotName = sanitizeStorageFilename(item.originalname, item.extension);
          const screenshotPath = `${teamUuid}/${screenshotName}`;

          const { error: shotErr } = await supabase.storage
            .from(BUCKET_SCREENSHOTS)
            .upload(screenshotPath, item.buffer, {
              contentType: item.contentType,
              upsert: false,
            });

          if (shotErr) {
            throw new ApiError(500, 'Failed to upload payment screenshot to private storage');
          }
          uploadedObjects.push({ bucket: BUCKET_SCREENSHOTS, path: screenshotPath });
          uploadedScreenshots.push({
            memberName: item.memberName || '',
            isLead: Boolean(item.isLead),
            memberOrder: Number(item.memberOrder ?? idx),
            path: screenshotPath,
            size: item.size,
          });
        }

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
          paymentScreenshotPath: uploadedScreenshots[0]?.path || '',
          paymentScreenshots: uploadedScreenshots,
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

    async createSignedTeamFileUrls({
      paymentScreenshotPath,
      paymentScreenshots,
      pptPdfPath,
      expiresInSeconds,
    }) {
      const supabase = getClient();
      const ttl = expiresInSeconds || config.SIGNED_URL_EXPIRY_SECONDS || 300;
      const safePdfPath = assertSafeStoragePath(pptPdfPath);

      const shotsToSign =
        Array.isArray(paymentScreenshots) && paymentScreenshots.length > 0
          ? paymentScreenshots
          : paymentScreenshotPath
            ? [
                {
                  memberName: 'Team Lead',
                  isLead: true,
                  memberOrder: 0,
                  path: paymentScreenshotPath,
                  size: 0,
                },
              ]
            : [];

      const safeShots = shotsToSign.map((shot) => ({
        ...shot,
        safePath: assertSafeStoragePath(shot.path),
      }));

      const [shotResults, pdfRes] = await Promise.all([
        Promise.all(
          safeShots.map((shot) =>
            supabase.storage.from(BUCKET_SCREENSHOTS).createSignedUrl(shot.safePath, ttl)
          )
        ),
        supabase.storage.from(BUCKET_PRESENTATIONS).createSignedUrl(safePdfPath, ttl),
      ]);

      const signedScreenshots = safeShots.map((shot, idx) => {
        const res = shotResults[idx];
        if (res.error || !res.data?.signedUrl) {
          throw new ApiError(500, 'Failed to generate signed URL for payment screenshot');
        }
        return {
          memberName: shot.memberName || '',
          isLead: Boolean(shot.isLead),
          memberOrder: Number(shot.memberOrder ?? idx),
          size: Number(shot.size || 0),
          url: res.data.signedUrl,
        };
      });

      if (pdfRes.error || !pdfRes.data?.signedUrl) {
        throw new ApiError(500, 'Failed to generate signed URL for project presentation');
      }

      return {
        paymentScreenshotUrl: signedScreenshots[0]?.url || null,
        paymentScreenshots: signedScreenshots,
        pptPdfUrl: pdfRes.data.signedUrl,
        expiresInSeconds: ttl,
      };
    },
  };
}

export const storageService = createStorageService();
