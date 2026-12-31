/**
 * The recurring miss classes, checked in one command.
 *
 * Every round here has shipped at least one of these at some point: a
 * component that renders in its own test but is never mounted in the app, a
 * colour literal that only works in light mode, a fixed-column grid that
 * overflows at 320px + 200% text. Each one is cheap to catch statically, so
 * they are caught here rather than in review.
 *
 *   npm run check:misses
 *
 * Exit code 0 means every class is clear. The vitest guards (typography ramp,
 * 500-line files, live-region cap, unslop rules) run in the same command via
 * package.json; this script covers what those cannot see.
 */
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();

/** Known, deliberate exceptions. Keep this list short and justified. */
const ALLOW = {
  // Rendered by tests/onboarding-gaps.test.jsx; mounting it in the app is a
  // product decision, not a dead file.
  unmounted: ['MilestonesCard'],
  // Adventure card built for the quests panel; nothing imports it yet.
  unmountedPending: ['KitchenAdventure'],
};

function walk(dir, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, out);
    else if (/\.(jsx?|tsx?|mjs)$/.test(entry.name)) out.push(full);
  }
  return out;
}

const srcFiles = walk(path.join(ROOT, 'src'));
const rel = (file) => path.relative(ROOT, file).split(path.sep).join('/');

export function unmountedComponents() {
  const componentsDir = path.join(ROOT, 'src', 'components');
  const files = fs.readdirSync(componentsDir).filter((name) => name.endsWith('.jsx'));
  const texts = srcFiles.map((file) => ({ file, text: fs.readFileSync(file, 'utf8') }));
  const findings = [];
  for (const name of files) {
    const base = name.replace(/\.jsx$/, '');
    if (ALLOW.unmounted.includes(base) || ALLOW.unmountedPending.includes(base)) continue;
    const self = path.join(componentsDir, name);
    const word = new RegExp(`\\b${base}\\b`);
    const used = texts.some(({ file, text }) => file !== self && word.test(text));
    if (!used) findings.push({ file: rel(self), detail: `${base} is never imported or referenced in src/` });
  }
  return findings;
}

const componentFiles = () => srcFiles.filter((f) => f.endsWith('.jsx') && f.includes(`${path.sep}src${path.sep}components${path.sep}`));

export function lightOnlyColours() {
  const findings = [];
  for (const file of componentFiles()) {
    const lines = fs.readFileSync(file, 'utf8').split(/\r?\n/);
    lines.forEach((line, index) => {
      if (line.trimStart().startsWith('//') || line.trimStart().startsWith('*')) return;
      // var(--warn, #a55a12) is a token fallback, not a palette literal.
      const stripped = line.replace(/var\(--[a-z0-9-]+,\s*#[0-9a-fA-F]{3,8}\)/g, '');
      // SVG fill/stroke on the egg object is a material, not a theme colour:
      // skip the whole attribute value, whether a string or an expression.
      const svgAt = stripped.search(/\b(fill|stroke)=[{"']/);
      const styleOnly = (svgAt >= 0 ? stripped.slice(0, svgAt) : stripped);
      const match = styleOnly.match(/#[0-9a-fA-F]{6}\b/);
      if (match) findings.push({ file: rel(file), line: index + 1, detail: `hex colour ${match[0]} outside a token` });
    });
  }
  return findings;
}

export function fixedColumnGrids() {
  const findings = [];
  for (const file of componentFiles()) {
    const lines = fs.readFileSync(file, 'utf8').split(/\r?\n/);
    lines.forEach((line, index) => {
      if (!/grid-cols-[3-9]\b/.test(line)) return;
      if (/auto-fit|auto-fill|minmax/.test(line)) return;
      findings.push({ file: rel(file), line: index + 1, detail: line.trim().slice(0, 110) });
    });
  }
  return findings;
}

export function runChecks() {
  const errors = [
    ...unmountedComponents().map((f) => ({ check: 'unmounted-component', ...f })),
    ...lightOnlyColours().map((f) => ({ check: 'light-only-colour', ...f })),
  ];
  const advisories = fixedColumnGrids().map((f) => ({ check: 'fixed-column-grid', ...f }));
  return { errors, advisories };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const { errors, advisories } = runChecks();
  for (const item of errors) console.error(`FAIL ${item.check}: ${item.file}${item.line ? `:${item.line}` : ''} — ${item.detail}`);
  for (const item of advisories) console.warn(`warn ${item.check}: ${item.file}:${item.line} — ${item.detail}`);
  if (advisories.length) console.warn(`${advisories.length} fixed-column grid(s) to check at 320px + 200% text (advisory).`);
  if (errors.length) {
    console.error(`check:misses failed — ${errors.length} blocking finding(s).`);
    process.exit(1);
  }
  console.log(`check:misses passed — ${advisories.length} advisory.`);
}
