import { readFileSync, readdirSync } from 'node:fs';
import { extname, join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { SHEET_ENTER_MS, SHEET_EXIT_MS, preferredScrollBehavior } from '../src/lib/motion.js';

const root = join(process.cwd(), 'src');
const files = (dir, out = []) => {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) files(path, out);
    else if (['.js', '.jsx', '.css'].includes(extname(entry.name))) out.push(path);
  }
  return out;
};
const read = (path) => readFileSync(path, 'utf8');

describe('shared motion technical floor', () => {
  it('never transitions all or animates layout properties', () => {
    const offenders = files(root).flatMap((path) => {
      const source = read(path);
      const matches = source.match(/transition\s*:\s*[^;\n]*\b(all|width|height|top|left)\b|transition-(all|width|height|top|left)\b/g) || [];
      return matches.map((match) => `${path}: ${match}`);
    });
    expect(offenders).toEqual([]);
  });

  it('uses a quicker sheet exit from the same timing contract', () => {
    expect(SHEET_EXIT_MS).toBe(Math.round(SHEET_ENTER_MS * 0.7));
    const sheet = read(join(root, 'components/Sheet.jsx'));
    expect(sheet).toContain('setRender(false), SHEET_EXIT_MS');
    expect(sheet).toContain('open ? SHEET_ENTER_MS : SHEET_EXIT_MS');
    const css = read(join(root, 'index.css'));
    expect(css).toContain(`--motion-sheet-enter: ${SHEET_ENTER_MS}ms`);
    expect(css).toContain(`--motion-sheet-exit: ${SHEET_EXIT_MS}ms`);
  });

  it('keeps reduced-motion coverage and removes dead or layout-driven effects', () => {
    const css = read(join(root, 'index.css'));
    const studio = read(join(root, 'le-studio.css'));
    const sheet = read(join(root, 'components/Sheet.jsx'));
    expect(css).toContain('*, *::before, *::after {');
    expect(css).toContain('animation: none !important;');
    expect(css).toContain('transition: none !important;');
    expect(css).toContain('scroll-behavior: auto !important;');
    expect(css).toContain('.press:hover, .press:active, button:active, .home-mode-card:active');
    expect(sheet).toContain('sheet-backdrop absolute inset-0');
    expect(sheet).toContain("pointerEvents: open ? 'auto' : 'none'");
    expect(css).toContain('.scanline { top: 50%; }');
    for (const dead of ['@keyframes rise', '@keyframes scanline', '@keyframes favourite-ring-pulse', '.bar-anim']) {
      expect(css).not.toContain(dead);
      expect(studio).not.toContain(dead);
    }
    for (const dead of ['@keyframes fade-in', '@keyframes app-enter', '@keyframes bubble-in', '@keyframes dot-bounce']) {
      expect(studio).not.toContain(dead);
    }
  });

  it('honours reduced motion for scripted smooth scrolling', () => {
    const original = globalThis.matchMedia;
    let query = '';
    try {
      globalThis.matchMedia = (value) => {
        query = value;
        return { matches: true };
      };
      expect(preferredScrollBehavior()).toBe('auto');
      expect(query).toBe('(prefers-reduced-motion: reduce)');
      globalThis.matchMedia = () => ({ matches: false });
      expect(preferredScrollBehavior()).toBe('smooth');
    } finally {
      if (original === undefined) delete globalThis.matchMedia;
      else globalThis.matchMedia = original;
    }
    expect(read(join(root, 'components/AiAssistant.jsx'))).toContain('behavior: preferredScrollBehavior()');
    expect(read(join(root, 'components/ShopTab.jsx'))).toContain('top: 0, behavior: preferredScrollBehavior()');
  });
});
