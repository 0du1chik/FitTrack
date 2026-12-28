export const IMAGE_WIDTHS = [320, 480, 640, 960] as const;

/**
 * Ширина зображення картки у сітці на різних точках перелому:
 * - >= 64rem (2+ стовпці поруч із фільтрами або бічною колонкою): ~20rem
 * - >= 40rem (2 стовпці): ~50vw
 * - вужче 40rem (1 стовпець): ~100vw
 */
export const CARD_SIZES =
  '(width >= 64rem) 20rem, (width >= 40rem) 50vw, 100vw';

export function buildImagePath(id: string, width: number): string {
  return `images/${encodeURIComponent(id)}-${width}.webp`;
}

export function buildSrcset(
  id: string,
  widths: readonly number[] = IMAGE_WIDTHS,
): string {
  return widths
    .map((width) => `${buildImagePath(id, width)} ${width}w`)
    .join(', ');
}
