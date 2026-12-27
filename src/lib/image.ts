/**
 * Cloudinary URL helper. Content stores the plain delivery URL as uploaded,
 * e.g. https://res.cloudinary.com/beavj5sp/image/upload/v1712345678/nlem/projects/gala.jpg
 * and this adds the transformations at render time:
 *   f_auto  best format for the browser (AVIF/WebP/JPEG)
 *   q_auto  automatic quality
 *   w_N     width in pixels, c_limit never upscales
 * Licence-free stock photos from Pexels (images.pexels.com) are sized the same way with Pexels' own
 * parameters (auto=compress, w=N). A file kept in public/images/ ("/images/…") gets the
 * site's subfolder in front (BASE_PATH, e.g. on the GitHub Pages preview). Any other URL is
 * returned unchanged.
 */
import { SITE_CONFIG } from '@/site.config';

export const CLOUDINARY_CLOUD = SITE_CONFIG.cloudinary.cloud;
const UPLOAD_PREFIX = `https://res.cloudinary.com/${CLOUDINARY_CLOUD}/image/upload/`;

export const DEFAULT_WIDTHS = [400, 800, 1200, 1600];

export function isCloudinary(url: string): boolean {
  return url.startsWith(UPLOAD_PREFIX);
}

const PEXELS = /^https:\/\/images\.pexels\.com\/photos\/\d+\/[^?]+/;
export function isPexels(url: string): boolean {
  return PEXELS.test(url);
}

/** "/images/brand/logo.png" → the address it is served at, with the site's subfolder if any. */
export function sitePath(url: string): string {
  const base = (typeof __BASE_PATH__ === 'string' ? __BASE_PATH__ : '/').replace(/\/+$/, '');
  return base + url;
}

export function cld(url: string, { width }: { width: number }): string {
  if (url.startsWith('/')) return sitePath(url);
  if (isPexels(url)) return `${url.split('?')[0]}?auto=compress&cs=tinysrgb&w=${Math.round(width)}`;
  if (!isCloudinary(url)) return url;
  return `${UPLOAD_PREFIX}f_auto,q_auto,w_${Math.round(width)},c_limit/${url.slice(UPLOAD_PREFIX.length)}`;
}

export function cldSrcSet(url: string, widths: number[] = DEFAULT_WIDTHS): string | undefined {
  if (!isCloudinary(url) && !isPexels(url)) return undefined;
  return widths.map((w) => `${cld(url, { width: w })} ${w}w`).join(', ');
}
