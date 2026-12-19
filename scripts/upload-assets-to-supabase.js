import { readdir, readFile } from 'node:fs/promises';
import { extname, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const projectRoot = resolve(fileURLToPath(new URL('..', import.meta.url)));
const assetsRoot = join(projectRoot, 'public', 'assets');
const supabaseUrl = process.env.SUPABASE_URL?.replace(/\/+$/, '');
const bucket = process.env.SUPABASE_STORAGE_BUCKET;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !bucket || !serviceKey) {
  console.error('Set SUPABASE_URL, SUPABASE_STORAGE_BUCKET, and SUPABASE_SERVICE_ROLE_KEY in .env.local.');
  process.exit(1);
}

const headers = {
  apikey: serviceKey,
  Authorization: `Bearer ${serviceKey}`,
};

const bucketResponse = await fetch(`${supabaseUrl}/storage/v1/bucket/${encodeURIComponent(bucket)}`, { headers });
if (!bucketResponse.ok) {
  console.error(`Could not access bucket "${bucket}" (${bucketResponse.status}). Create the bucket or check the project settings.`);
  process.exit(1);
}

const bucketInfo = await bucketResponse.json();
if (!bucketInfo.public) {
  console.error(`Bucket "${bucket}" is private. Make it public so portfolio visitors can load media.`);
  process.exit(1);
}

async function listFiles(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  const files = await Promise.all(entries.map((entry) => {
    const path = join(directory, entry.name);
    return entry.isDirectory() ? listFiles(path) : [path];
  }));
  return files.flat();
}

const contentTypes = {
  '.glb': 'model/gltf-binary',
  '.jpeg': 'image/jpeg',
  '.jpg': 'image/jpeg',
  '.mp3': 'audio/mpeg',
  '.mpeg': 'audio/mpeg',
  '.mp4': 'video/mp4',
  '.png': 'image/png',
  '.webp': 'image/webp',
};

const files = await listFiles(assetsRoot);
let uploaded = 0;
let failed = 0;

for (const file of files) {
  const objectPath = relative(assetsRoot, file).split(sep).join('/');
  const encodedPath = objectPath.split('/').map(encodeURIComponent).join('/');
  const contentType = contentTypes[extname(file).toLowerCase()] ?? 'application/octet-stream';
  const response = await fetch(`${supabaseUrl}/storage/v1/object/${encodeURIComponent(bucket)}/${encodedPath}`, {
    method: 'POST',
    headers: {
      ...headers,
      'Content-Type': contentType,
      'Cache-Control': 'public, max-age=31536000, immutable',
      'x-upsert': 'true',
    },
    body: await readFile(file),
  });

  if (!response.ok) {
    failed += 1;
    console.error(`Upload failed for ${objectPath} (${response.status}).`);
    continue;
  }
  uploaded += 1;
}

console.log(`Uploaded ${uploaded} of ${files.length} assets to "${bucket}".`);
if (failed) process.exitCode = 1;
