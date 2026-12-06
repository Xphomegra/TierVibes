export const TIER_COLOR_PALETTE = [
  { name: 'Coral Red', hex: '#F43F5E' },
  { name: 'Tangerine', hex: '#F97316' },
  { name: 'Amber Gold', hex: '#EAB308' },
  { name: 'Lime', hex: '#84CC16' },
  { name: 'Emerald', hex: '#10B981' },
  { name: 'Teal', hex: '#14B8A6' },
  { name: 'Sky Blue', hex: '#0EA5E9' },
  { name: 'Indigo', hex: '#6366F1' },
  { name: 'Violet', hex: '#8B5CF6' },
  { name: 'Fuchsia', hex: '#D946EF' },
  { name: 'Slate', hex: '#64748B' },
  { name: 'Charcoal', hex: '#334155' },
];

export const ITEM_CARD_PALETTE = [
  { name: 'Neutral Slate', hex: '#1E293B' },
  { name: 'Deep Indigo', hex: '#312E81' },
  { name: 'Crimson', hex: '#881337' },
  { name: 'Forest', hex: '#064E3B' },
  { name: 'Ocean', hex: '#0C4A6E' },
  { name: 'Amber', hex: '#78350F' },
  { name: 'Plum', hex: '#581C87' },
  { name: 'Warm Stone', hex: '#44403C' },
];

export function getContrastTextColor(hexColor: string): string {
  const clean = hexColor.replace('#', '');
  const expanded =
    clean.length === 3
      ? clean
          .split('')
          .map((c) => c + c)
          .join('')
      : clean;

  if (expanded.length !== 6) return '#FFFFFF';

  const r = parseInt(expanded.slice(0, 2), 16) / 255;
  const g = parseInt(expanded.slice(2, 4), 16) / 255;
  const b = parseInt(expanded.slice(4, 6), 16) / 255;

  const toLinear = (c: number) =>
    c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);

  const luminance =
    0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);

  return luminance > 0.36 ? '#0F172A' : '#FFFFFF';
}
