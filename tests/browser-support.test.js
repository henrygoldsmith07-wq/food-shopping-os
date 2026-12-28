import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

/**
 * Browser-support pass (27 Dec 2026): the app targets the Next.js 16 default
 * browserslist (chrome 111, edge 111, firefox 111, safari 16.4). Two prefixes
 * from the iOS 12 era were still shipping: `-webkit-overflow-scrolling`
 * (momentum scrolling is the default since iOS 13) and `-webkit-mask-image`
 * (Safari 15.4+ takes the unprefixed property). They are gone now;
 * `-webkit-backdrop-filter` stays because Safari 16.4-17 only know the prefix.
 */
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (rel) => fs.readFileSync(path.join(root, rel), 'utf8');
const css = ['src/index.css', 'src/le-studio.css'].map(read).join('\n');

describe('browser support (Next.js 16 browserslist)', () => {
  it('drops the iOS 12-era prefixes every supported browser has moved past', () => {
    expect(css).not.toContain('-webkit-overflow-scrolling');
    expect(css).not.toContain('-webkit-mask-image');
    expect(css).toContain('mask-image: linear-gradient');
    expect(css).toContain('scroll-snap-type: x mandatory');
  });

  it('keeps the prefixes Safari 16.4 still needs', () => {
    expect(css).toContain('-webkit-backdrop-filter');
    expect(css).toContain('-webkit-text-size-adjust: 100%');
  });
});
