import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { createClient } from '@supabase/supabase-js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.resolve(__dirname, '../.env') });

const DRY_RUN = process.argv.includes('--dry-run');
const GRACE_HOURS = 24;

async function listBucketFiles(supabase, bucket) {
  const files = [];
  const { data: folders, error } = await supabase.storage.from(bucket).list('', { limit: 1000 });
  if (error) throw error;

  for (const entry of folders || []) {
    if (!entry.id) {
      const { data: nested, error: nestedErr } = await supabase.storage
        .from(bucket)
        .list(entry.name, { limit: 1000 });
      if (nestedErr) throw nestedErr;
      for (const file of nested || []) {
        files.push({
          path: `${entry.name}/${file.name}`,
          createdAt: file.created_at,
        });
      }
    } else {
      files.push({
        path: entry.name,
        createdAt: entry.created_at,
      });
    }
  }
  return files;
}

async function main() {
  const supabaseUrl = process.env.SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!supabaseUrl || !serviceRoleKey) {
    console.error('Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in environment.');
    process.exit(1);
  }

  const supabase = createClient(supabaseUrl, serviceRoleKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });

  const { data: submissions, error: subErr } = await supabase
    .from('project_submissions')
    .select('payment_screenshot_path, payment_screenshots, ppt_pdf_path');

  if (subErr) {
    console.error('Failed to query project_submissions:', subErr.message);
    process.exit(1);
  }

  const referencedShots = new Set();
  for (const s of submissions || []) {
    if (s.payment_screenshot_path) referencedShots.add(s.payment_screenshot_path);
    if (Array.isArray(s.payment_screenshots)) {
      for (const entry of s.payment_screenshots) {
        if (entry?.path) referencedShots.add(entry.path);
      }
    }
  }
  const referencedPpts = new Set((submissions || []).map((s) => s.ppt_pdf_path));
  const cutoffMs = Date.now() - GRACE_HOURS * 60 * 60 * 1000;

  for (const [bucket, refSet] of [
    ['payment-screenshots', referencedShots],
    ['project-presentations', referencedPpts],
  ]) {
    const objects = await listBucketFiles(supabase, bucket);
    const orphans = objects.filter((obj) => {
      if (refSet.has(obj.path)) return false;
      const ts = obj.createdAt ? new Date(obj.createdAt).getTime() : 0;
      return ts === 0 || ts < cutoffMs;
    });

    console.log(`[${bucket}] Total objects: ${objects.length}, Orphaned (> ${GRACE_HOURS}h): ${orphans.length}`);
    if (orphans.length > 0 && !DRY_RUN) {
      const paths = orphans.map((o) => o.path);
      const { error: rmErr } = await supabase.storage.from(bucket).remove(paths);
      if (rmErr) {
        console.error(`[${bucket}] Cleanup failed:`, rmErr.message);
      } else {
        console.log(`[${bucket}] Removed ${paths.length} orphaned files.`);
      }
    }
  }
}

main().catch((err) => {
  console.error('Cleanup error:', err);
  process.exit(1);
});
