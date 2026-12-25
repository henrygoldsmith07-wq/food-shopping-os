import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (rel) => fs.readFileSync(path.join(root, rel), 'utf8');

describe('shop actions grid at 200% text', () => {
  it('caps the auto-fit track so two columns fit a 240px content box at 320px + 200% text', () => {
    // At 320px + 200% text the 4.5rem (144px) track gave the grid one explicit
    // column; the col-span-2 Add button then created an implicit second column
    // (144 + 147 + 20 gap = 311px) and pushed the List tab 31px past the
    // viewport (measured on the production build of 9507a78 in Pixel 7
    // emulation). min(4.5rem, 45%) = 108px there, so two tracks fit (236px).
    const text = read('src/components/ShopTab.jsx');
    expect(text).toContain('grid-cols-[repeat(auto-fit,minmax(min(4.5rem,45%),1fr))]');
  });
});
