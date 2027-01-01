import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';

// WCAG contrast of two hex colours.
const luminance = (hex) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (a, b) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};

describe('theme contrast', () => {
  it('[TC-THEME-UT-001][FE-UT] keeps red text and red buttons readable in both themes', () => {
    const css = readFileSync('src/index.css', 'utf8');
    const values = (name) => [...css.matchAll(new RegExp(`--${name}: (#[0-9A-Fa-f]{6});`, 'g'))].map((m) => m[1]);
    const [reds, onReds, cards, pages] = ['destructive', 'destructive-foreground', 'card', 'background'].map(values);
    expect([reds, onReds, cards, pages].map((v) => v.length)).toEqual([2, 2, 2, 2]);
    reds.forEach((red, i) => {
      for (const other of [onReds[i], cards[i], pages[i]]) expect(contrast(red, other), `${red} / ${other}`).toBeGreaterThanOrEqual(4.5);
    });
  });
});
