import { href } from './url';

/** Build a responsive srcset from the generated -480/-640/-960 WebP variants. */
export function imageSrcSet(file: string, width: number): string | undefined {
  if (!file.endsWith('.webp') || width <= 600) return undefined;
  const stem = file.replace(/\.webp$/, '');
  const items = [`${href(`${stem}-480.webp`)} 480w`];
  if (width > 760) items.push(`${href(`${stem}-640.webp`)} 640w`);
  if (width > 1080) items.push(`${href(`${stem}-960.webp`)} 960w`);
  items.push(`${href(file)} ${width}w`);
  return items.join(', ');
}

/** Card display sizes: two columns on phones, four columns on desktop. */
export const CARD_IMAGE_SIZES =
  '(max-width: 767px) calc(50vw - 26px), (max-width: 1100px) 46vw, 330px';

/** Expanded card runs the full content width. */
export const CARD_IMAGE_SIZES_EXPANDED =
  '(max-width: 1400px) calc(100vw - 40px), 1320px';

/** Full content column (work detail cover, inline video poster, next-project banner). */
export const WORK_WIDE_SIZES =
  '(max-width: 1400px) calc(100vw - 40px), 1320px';

/** Half-width gallery figure in the work detail column. */
export const WORK_HALF_SIZES =
  '(max-width: 767px) calc(100vw - 40px), (max-width: 1400px) 50vw, 650px';

/** Work list entry image. */
export const WORK_ENTRY_SIZES =
  '(max-width: 900px) calc(100vw - 40px), 620px';