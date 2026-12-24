import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const readme = readFileSync('README.md', 'utf8');
const top = readme.split('## Why this is different')[0];

describe('the README states the offer', () => {
  it('says Forq is free with no account needed and links the live app', () => {
    expect(top).toContain('**Free, no account needed.**');
    expect(top).toContain('[Open Forq](https://food-shopping-os.vercel.app/)');
    expect(top).toContain('local-first by default; sync is optional');
    expect(top).not.toMatch(/free trial|money-back/i);
  });
});
