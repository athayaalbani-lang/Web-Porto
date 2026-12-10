const siteRoot = new URL(import.meta.env.DEV ? '/' : '../', import.meta.url);

export const siteLink = (path = '') => new URL(path, siteRoot).href;
export const media = (filename) => {
  const supabaseUrl = import.meta.env.VITE_SUPABASE_URL?.replace(/\/+$/, '');
  const bucket = import.meta.env.VITE_SUPABASE_STORAGE_BUCKET;
  if (!supabaseUrl || !bucket) return siteLink(`assets/${filename}`);

  const objectPath = filename.split('/').map(encodeURIComponent).join('/');
  return `${supabaseUrl}/storage/v1/object/public/${encodeURIComponent(bucket)}/${objectPath}`;
};

if (typeof document !== 'undefined') {
  let favicon = document.querySelector('link[rel="icon"]');
  if (!favicon) {
    favicon = document.createElement('link');
    favicon.rel = 'icon';
    favicon.type = 'image/png';
    document.head.append(favicon);
  }
  favicon.href = media('pixel-head.png');
}

export const faviconUrl = media('pixel-head.png');
