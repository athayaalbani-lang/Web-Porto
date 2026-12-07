const siteRoot = new URL(import.meta.env.DEV ? '/' : '../', import.meta.url);

export const siteLink = (path = '') => new URL(path, siteRoot).href;
export const media = (filename) => siteLink(`assets/${filename}`);
