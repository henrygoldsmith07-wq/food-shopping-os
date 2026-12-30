import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

/**
 * Design lock-in (docs/DESIGN.md): the drift this guards against is the
 * generic SaaS card kit creeping back — shouting uppercase eyebrow
 * labels, decorative rise staggers, drifting text sizes and off-scale
 * radii. These scans fail loudly if any of it returns.
 */
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const scanRoots = ['src/components', 'src/app'].map((d) => path.join(root, d));

function jsxFiles(dir) {
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) return jsxFiles(p);
    return /\.(jsx?|tsx?)$/.test(e.name) ? [p] : [];
  });
}

const files = [...scanRoots.flatMap(jsxFiles), path.join(root, 'src/App.jsx')];
const texts = files.map((f) => ({ rel: path.relative(root, f), text: fs.readFileSync(f, 'utf8') }));

// Core ramp + the recorded display steps (onboarding hero, week-cost
// figure, and the 29 Dec 2026 anchor numerals: 3.5rem / 4.5rem). See
// docs/DESIGN.md "Tokens and lock-in".
const ALLOWED_SIZES = new Set([
  '0.75rem', '0.8125rem', '0.9375rem', '1rem', '1.125rem', '1.25rem',
  '1.375rem', '1.75rem', '2.25rem', '3rem', '3.5rem', '4.5rem',
]);
// Radius scale: lg inputs/menus, xl cards/buttons, 3xl sheets/heroes,
// full pills; `t` is the recorded waiver for bar-chart data ends.
const ALLOWED_RADII = new Set(['lg', 'xl', '3xl', 'full', 't']);

describe('design lock-in (docs/DESIGN.md)', () => {
  it('has no uppercase eyebrow labels in component or app markup', () => {
    const offenders = texts.filter(({ text }) => /\buppercase\b/.test(text)).map(({ rel }) => rel);
    expect(offenders).toEqual([]);
  });

  it('has no decorative rise staggers in classNames', () => {
    const offenders = [];
    for (const { rel, text } of texts) {
      for (const line of text.split('\n')) {
        if (/className/.test(line) && /\brise(-\d+)?\b/.test(line)) offenders.push(`${rel}: ${line.trim()}`);
      }
    }
    expect(offenders).toEqual([]);
  });

  it('keeps every text size on the stated ramp', () => {
    const found = new Set();
    for (const { text } of texts) {
      for (const m of text.matchAll(/text-\[([0-9.]+rem)\]/g)) found.add(m[1]);
    }
    expect([...found].filter((s) => !ALLOWED_SIZES.has(s))).toEqual([]);
  });

  it('works out displayed figures as receipt-ticket rows, not boxed KPI cards', () => {
    // docs/DESIGN.md remaining-generic pass: pantry, waste-plan,
    // outcomes and analytics figures are ticket rows. A boxed stat
    // grid returning in any of these files reintroduces the dashboard
    // default the signature move replaced.
    const ticketFiles = [
      'src/components/PantryView.jsx',
      'src/components/PantryIntelligenceCard.jsx',
      'src/components/WastePlanCard.jsx',
      'src/components/OutcomeDashboard.jsx',
      'src/components/AnalyticsPanel.jsx',
      // Deeper pass (docs/DESIGN.md): the remaining display-only stat
      // boxes — week totals, pantry cover, nutrient-data quality and
      // the Home numbers gauges — are ticket rows too.
      'src/components/HomeNumbers.jsx',
      'src/components/HomeFoodLoop.jsx',
      'src/components/PlanTotals.jsx',
      'src/components/WeekLoopPlan.jsx',
      'src/components/NutritionPanel.jsx',
    ];
    for (const rel of ticketFiles) {
      const text = fs.readFileSync(path.join(root, rel), 'utf8');
      expect(text, rel).toContain('ticket-row');
    }
    // PantryView keeps grid-cols for its add-item / add-by-photo buttons:
    // those are controls, not display stats, so only these files are
    // held to a no-stat-grid rule.
    for (const rel of ticketFiles.filter((f) => !f.endsWith('PantryView.jsx'))) {
      const text = fs.readFileSync(path.join(root, rel), 'utf8');
      expect(text, rel).not.toMatch(/grid-cols-[23]/);
    }
    // Mixed files: figures are ticket rows, but form/control grids are
    // deliberate (budget inputs, quick-add fields, stage buttons,
    // badge tiles), so only the ticket-row presence is locked in.
    const mixedTicketFiles = [
      'src/components/ProfileTab.jsx',
      'src/components/BudgetPanel.jsx',
      'src/components/LearnTab.jsx',
      'src/components/FoodDetail.jsx',
    ];
    for (const rel of mixedTicketFiles) {
      const text = fs.readFileSync(path.join(root, rel), 'utf8');
      expect(text, rel).toContain('ticket-row');
    }
    // Home numbers traded its two fitness-style gauge rings for ticket
    // rows with a thin meter; a ring returning is the dashboard default
    // creeping back.
    expect(fs.readFileSync(path.join(root, 'src/components/HomeNumbers.jsx'), 'utf8')).not.toContain('<Ring');
  });

  it('spends no decorative gradients in markup', () => {
    // Deeper pass (docs/DESIGN.md): the Taste-match button and the
    // onboarding washes were linear/radial gradient decoration with no
    // brand reason, so they are flat accent/card now. The one recorded
    // waiver is TasteGame's photo scrim (bg-gradient-to-t), which keeps
    // white text legible over the dish artwork. `.hero-gradient` is a
    // legacy class name that renders transparent, not a gradient.
    const offenders = [];
    for (const { rel, text } of texts) {
      if (rel.endsWith('TasteGame.jsx')) continue;
      if (/linear-gradient|radial-gradient|bg-gradient/.test(text)) offenders.push(rel);
    }
    expect(offenders).toEqual([]);
  });

  it('does not truncate tonight dish names or repeat-lunch dates at phone width', () => {
    // Inspicado pass (docs/DESIGN.md): screenshots at 390px showed the Cook
    // tab cutting "Coconut Chickpea Curry" to "Coconut Chic…" and the
    // plan-tomorrow row cutting the repeat dates off mid-word, because a
    // shrink-0 button squeezes the text column. Those two surfaces wrap
    // instead; a truncate returning here reintroduces the cut.
    for (const rel of ['src/components/CookTab.jsx', 'src/components/CookTwiceCard.jsx']) {
      const text = fs.readFileSync(path.join(root, rel), 'utf8');
      for (const line of text.split('\n')) {
        if (/className/.test(line)) expect(line, `${rel}: ${line.trim()}`).not.toMatch(/\btruncate\b/);
      }
    }
  });

  it('shows each recipe card as a menu slip with its kitchen working-out', () => {
    // "Specific, not generic" pass (docs/DESIGN.md): the recipe grid was the
    // last product-card kit screen (grey image tile, badge over art, price
    // under meta). Dish names lead now and the two ticket rows say what the
    // card is for: how much of it you already have, and what a serving costs.
    // A FoodArt banner or a boxed stat creeping back fails here.
    const text = fs.readFileSync(path.join(root, 'src/components/RecipesTab.jsx'), 'utf8');
    expect(text).toContain('ticket-row');
    expect(text).toContain('You have');
    expect(text).toContain('Per serving');
    expect(text).not.toContain('<FoodArt');
    expect(text).not.toMatch(/h-40 w-full|h-28 w-full/);
    // Phone cards are one column; two-column product tiles start at 640px.
    const css = fs.readFileSync(path.join(root, 'src/index.css'), 'utf8');
    expect(css).toMatch(/\.recipe-grid\s*\{\s*grid-template-columns:\s*1fr;/);
    // The `.tap` hit-area helper must not force `position: relative` over an
    // overlay button's `absolute` utility (the clipped heart/back bug).
    expect(css).toMatch(/\.tap:not\(\.absolute\):not\(\.fixed\)\s*\{\s*position:\s*relative;/);
  });

  it('opens each recipe dish-first as a menu slip, with no art banner', () => {
    // 17 Dec Inspicado follow-up (docs/DESIGN.md): the detail page still led
    // with a 224px FoodArt banner, so the dish name sat below the fold on a
    // phone. The header card now carries the same ticket working-out as the
    // cards (You have / Per serving); a banner creeping back fails here.
    const text = fs.readFileSync(path.join(root, 'src/components/RecipeDetail.jsx'), 'utf8');
    expect(text).toContain('ticket-row');
    expect(text).toContain('You have');
    expect(text).toContain('Per serving');
    expect(text).not.toContain('<FoodArt');
    expect(text).not.toMatch(/h-56/);
  });

  it('keeps every radius on the stated scale', () => {
    const offenders = [];
    for (const { rel, text } of texts) {
      if (/rounded-\[/.test(text)) offenders.push(`${rel}: arbitrary radius`);
      for (const m of text.matchAll(/\brounded-([a-z0-9]+)/g)) {
        if (!ALLOWED_RADII.has(m[1])) offenders.push(`${rel}: rounded-${m[1]}`);
      }
    }
    expect(offenders).toEqual([]);
  });
});
