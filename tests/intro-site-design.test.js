import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { createExampleWeekState, DEMO_DINNER_IDS, isDemoState } from '../src/data/exampleWeek.js';
import { PRIMARY_LOOP, PRODUCT } from '../src/data/product.js';
import { estimateBasket, receiptPrices, rowEstimate } from '../src/lib/basket-estimate.js';

const html = readFileSync('forq-site/index.html', 'utf8');
const text = html
  .replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/g, ' ')
  .replace(/<style>[\s\S]*?<\/style>/g, ' ')
  .replace(/<[^>]+>/g, ' ')
  .replace(/&amp;/g, '&')
  .replace(/\s+/g, ' ');

const localReferences = [...html.matchAll(/(?:src|href|srcset)="(\.\/[^"]+)"/g)].map((match) => match[1]);

const focusImages = [
  { src: './assets/week-focus.webp', width: 350, height: 330 },
  { src: './assets/plan-focus.webp', width: 350, height: 310 },
  { src: './assets/list-focus.webp', width: 350, height: 213 },
  { src: './assets/list-row-focus.webp', width: 350, height: 306 },
  { src: './assets/cook-focus.webp', width: 350, height: 340 },
];

describe('the intro site keeps its specific product story', () => {
  it('leads with the canonical promise and the three primary-loop steps', () => {
    expect(text).toContain(PRODUCT.promise);
    for (const step of PRIMARY_LOOP) expect(text).toContain(step.name);
    expect(text.indexOf(PRIMARY_LOOP[0].name)).toBeLessThan(text.indexOf(PRIMARY_LOOP[1].name));
    expect(text.indexOf(PRIMARY_LOOP[1].name)).toBeLessThan(text.indexOf(PRIMARY_LOOP[2].name));
  });

  it('uses only receipt figures that match the real isolated demo', () => {
    const demo = createExampleWeekState('2026-12-18');
    expect(isDemoState(demo)).toBe(true);
    expect(DEMO_DINNER_IDS).toHaveLength(7);
    expect(demo.pantry).toHaveLength(4);
    expect(demo.shops).toHaveLength(2);
    expect(demo.shoppingList.length).toBeGreaterThan(0);

    const rows = [...html.matchAll(/<div class="receipt-row"><dt>(.*?)<\/dt><dd>(.*?)<\/dd><\/div>/g)]
      .map((match) => [match[1], match[2]]);
    expect(rows).toEqual(expect.arrayContaining([
      ['Dinners on the plan', '7'],
      ['Staples in the demo pantry', '4'],
      ['Demo receipts', '2'],
      ['Changes to your real kitchen', '0'],
      ['Shopping list', '1'],
    ]));
  });

  it('ties the loop docket to the real isolated demo state', () => {
    const demo = createExampleWeekState('2026-12-18');
    const loop = html.match(/<section class="section" id="loop"[\s\S]*?<\/section>/)?.[0];
    const traybakeNights = DEMO_DINNER_IDS.filter((id) => id === 'chicken-traybake').length;
    const chicken = demo.shoppingList.find((item) => item.name === 'Chicken thighs');

    expect(loop).toBeDefined();
    expect(chicken).toMatchObject({
      requiredQty: '8', pantryQty: '', shortfallQty: '8', pantryTruth: 'unknown',
    });
    expect(loop).toContain(`Traybake nights</dt><dd>${traybakeNights} of ${DEMO_DINNER_IDS.length}</dd>`);
    expect(loop).toContain(`Other dinner slots</dt><dd>${DEMO_DINNER_IDS.length - traybakeNights}</dd>`);
    expect(loop).toContain(`Chicken thighs needed</dt><dd>${chicken.requiredQty}</dd>`);
    expect(loop).toContain('Confirmed pantry stock</dt><dd>None recorded</dd>');
    expect(loop).toContain(`Shortfall</dt><dd>Buy ${chicken.shortfallQty}</dd>`);
    expect(loop).toContain(`Demo pantry staples</dt><dd>${demo.pantry.length}</dd>`);
    for (const item of demo.pantry) expect(loop.toLowerCase()).toContain(item.name.toLowerCase());
  });

  it('separates the demo receipt record from an honest unpriced row', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-12-18T12:00:00Z'));
    try {
      const demo = createExampleWeekState('2026-12-18');
      const market = demo.shops.find((shop) => shop.store === 'Demo Market');
      const receiptLine = market.items.find((item) => item.name === 'Chicken thighs');
      const chicken = demo.shoppingList.find((item) => item.name === 'Chicken thighs');
      const evidence = { receipts: receiptPrices(demo.shops), now: Date.now() };
      const estimate = rowEstimate(chicken, evidence);
      const basket = estimateBasket(demo.shoppingList, evidence);
      const proof = html.match(/<aside class="price-proof"[\s\S]*?<\/aside>/)?.[0];

      expect(receiptLine).toMatchObject({ price: 4.5, qty: '600 g' });
      expect(estimate).toMatchObject({ price: null, source: 'unpriced', reason: 'count-weight' });
      // The setup replaces refreshed shelf prices with the hand-written table,
      // so only the stable row counts are asserted here. The captured app total
      // is checked against the real refreshed data in the browser evidence.
      expect(basket).toMatchObject({ estimatedCount: 22, unknownCount: 1 });
      expect(proof).toBeDefined();
      expect(proof).toContain(`<dt>Chicken thighs</dt><dd>${receiptLine.qty}</dd>`);
      expect(proof).toContain(`<dt>Receipt line</dt><dd>£${receiptLine.price.toFixed(2)}</dd>`);
      expect(proof).toContain('Trusted record');
      expect(proof).toContain('A count and a weight are not silently converted');
      expect(html).toContain('£32.64 estimated total with one row unpriced');
      expect(html).toContain('href="https://food-shopping-os.vercel.app/?demo=1&amp;shortcut=shop&amp;view=prices"');
      expect(html).not.toContain('an estimated £27.00');
      expect(html).not.toContain('derived from Demo Market receipt history');
      expect(html).not.toContain('about £27.00 paid at Demo Market');
      expect(html).not.toContain('keep their source, date and confidence beside them');
      expect(html).toContain('Optional signed-in live retailer checks');
    } finally {
      vi.useRealTimers();
    }
  });

  it('keeps the small print, closing and footer tied to checkable evidence', () => {
    expect(html.match(/class="detail-check"/g)).toHaveLength(4);
    expect(html).toContain('href="#price-proof">Demo Market receipt above</a>');
    expect(html).toContain('href="#screens">the gallery row’s honest price state</a>');
    expect(html).toContain('href="https://food-shopping-os.vercel.app/?demo=1&amp;shortcut=shop&amp;view=prices">the Prices evidence screen</a>');
    expect(html).toContain('Follow the traybake before you plan your week');
    expect(html).toContain('>Follow the traybake demo</a>');
    expect(html).toContain('Forq demo evidence, captured 18 December 2026. Zero real-kitchen changes.');
    expect(html).not.toContain('One week, with the working shown');
    expect(html).not.toContain('Honest details before you try it');
    expect(html).not.toContain('See the week before you start yours');
  });

  it('does not bring back stale claims or the generic KPI and feature-card kit', () => {
    expect(html).not.toMatch(/500\+|data modules|One app for food|Without the theatre|class="stats"|class="stat"|id="features"/i);
    expect(html).not.toMatch(/text-transform\s*:\s*uppercase|linear-gradient|radial-gradient|@keyframes|transition\s*:\s*all/i);
    expect(html).not.toMatch(/aggregateRating|testimonial|\d+(?:\.\d+)?★/i);
  });

  it('ships no executable script, external font, tracker or third-party asset', () => {
    expect(html).not.toMatch(/<script(?![^>]*type="application\/ld\+json")/i);
    expect(html).not.toMatch(/@font-face|fonts\.googleapis|fonts\.gstatic|googletagmanager|plausible|segment\.io/i);
    const external = [...html.matchAll(/(?:src|href|srcset)="(https?:\/\/[^"]+)"/g)].map((match) => match[1]);
    for (const url of external) {
      expect(
        url.startsWith('https://food-shopping-os.vercel.app/')
        || url.startsWith('https://github.com/henrygoldsmith07-wq/food-shopping-os'),
        `unexpected third-party asset or link: ${url}`,
      ).toBe(true);
    }
  });
});

describe('the intro site keeps its accessibility and media floor', () => {
  it('has one h1, a focusable main landmark and native disclosures', () => {
    expect(html.match(/<h1[\s>]/g)).toHaveLength(1);
    expect(html).toContain('<main id="main" tabindex="-1">');
    expect(html).toContain('<header class="site-header">');
    expect(html).toContain('<nav class="nav" aria-label="Site">');
    expect(html).toContain('<footer class="footer">');
    expect(html.match(/<summary>/g)).toHaveLength(4);
    expect(html).toContain('a:focus-visible, summary:focus-visible');
  });

  it('gives every image alt text and dimensions, with lazy evidence images', () => {
    const images = [...html.matchAll(/<img\b[^>]*>/g)].map((match) => match[0]);
    expect(images.length).toBeGreaterThanOrEqual(focusImages.length + 1);
    for (const image of images) {
      expect(image).toMatch(/alt="[^"]*"/);
      expect(image).toMatch(/width="\d+"/);
      expect(image).toMatch(/height="\d+"/);
    }
    const evidence = images.filter((image) => image.includes('./assets/'));
    expect(evidence).toHaveLength(focusImages.length);
    for (const image of evidence) expect(image).toContain('loading="lazy"');
    for (const expected of focusImages) {
      const image = images.find((candidate) => candidate.includes(`src="${expected.src}"`));
      expect(image, expected.src).toBeDefined();
      expect(image).toContain(`width="${expected.width}"`);
      expect(image).toContain(`height="${expected.height}"`);
      expect(image).toContain('loading="lazy"');
    }
  });

  it('at least halves the rendered phone image height with focused crops', () => {
    const phoneWidth = 358;
    // The previous gallery used four full 390x844 screens.
    const fullHeight = 4 * (844 * phoneWidth / 390);
    // The two List images share one figure with a 12px vertical gap.
    const focusedHeight = focusImages.reduce(
      (total, image) => total + image.height * phoneWidth / image.width,
      12,
    );
    expect(focusedHeight).toBeLessThan(fullHeight / 2);
  });

  it('serves a real dark screenshot for every light evidence image', () => {
    const sources = [...html.matchAll(/<source srcset="(\.\/assets\/[^"]+-dark\.webp)" media="\(prefers-color-scheme: dark\)">/g)].map((match) => match[1]);
    expect(sources).toHaveLength(focusImages.length);
    for (const source of sources) {
      const light = source.replace(/-dark\.webp$/, '.webp');
      expect(html).toContain(`src="${light}"`);
    }
  });

  it('keeps every local asset on disk and the social image at its declared size', () => {
    for (const reference of new Set(localReferences)) {
      expect(existsSync(join('forq-site', reference)), `missing local asset ${reference}`).toBe(true);
    }
    const social = readFileSync('forq-site/og-image.png');
    expect(social.readUInt32BE(16)).toBe(1200);
    expect(social.readUInt32BE(20)).toBe(630);
    expect(html).toContain('content="./og-image.png"');
  });

  it('keeps motion optional and the radius and shadow scales finite', () => {
    expect(html).toContain('@media (prefers-reduced-motion: reduce)');
    expect(html).toContain('.button-primary { transition: none; }');
    expect(html).toContain('.button-primary:active { transform: none; }');
    const radii = [...html.matchAll(/border-radius:\s*([^;]+)/g)].map((match) => match[1].trim());
    for (const radius of radii) expect(['8px', '12px', '16px', '22px', '999px'].includes(radius)).toBe(true);
    const shadows = [...html.matchAll(/box-shadow:\s*([^;]+)/g)].map((match) => match[1].trim());
    expect(shadows).toEqual(['var(--shadow-receipt)']);
  });
});
