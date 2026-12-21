import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const read = (path) => readFileSync(path);
const text = (path) => read(path).toString('utf8').replace(/\r\n/g, '\n');

describe('one existing Forq brand master', () => {
  it('uses the app ribbon SVG on the static site, not a second mark', () => {
    const master = text('public/logo.svg');
    const expected = master.replace(
      'viewBox="0 0 100 100"',
      'viewBox="0 0 100 100" width="512" height="512"',
    );
    expect(text('forq-site/icon.svg')).toBe(expected);
    expect(text('forq-site/icon.svg')).not.toContain('>Fq</text>');
  });

  it('ships byte-identical app and site PNG masters at their declared sizes', () => {
    for (const size of [192, 512]) {
      const app = read(`public/icon-${size}.png`);
      const site = read(`forq-site/icon-${size}.png`);
      expect(site.equals(app)).toBe(true);
      expect(site.readUInt32BE(16)).toBe(size);
      expect(site.readUInt32BE(20)).toBe(size);
    }
    const social = read('forq-site/og-image.png');
    expect(social.readUInt32BE(16)).toBe(1200);
    expect(social.readUInt32BE(20)).toBe(630);
  });
});
