/**
 * Does the scraper actually work against the real web?
 *
 * The unit suite proves the parsing logic is right against a mocked fetch.
 * That is a different claim from "a real supermarket will give us a price",
 * and no amount of mocking closes the gap.
 *
 * This runs the shipped code — the same robots gate, the same fetch ladder,
 * the same matching rule — against the real retailers, and reports shop by
 * shop what it met. It shares every line of that logic with the `?diagnose=`
 * mode on the deployed app, so the two cannot drift into disagreeing about
 * what the scraper does.
 *
 *   npm run check:scraper
 *   npm run check:scraper -- --query "2 pints semi-skimmed milk"
 *   npm run check:scraper -- --retailer tesco --json
 *
 * If this machine cannot reach the open web — a corporate proxy, a VPN, a
 * sandbox egress policy — it says so and measures nothing, rather than
 * reporting nine identical failures as nine retailers refusing you.
 *
 * Exit 0 means the run proved the thing it is named for: the web was reached,
 * at least one shop was measured, and the model fallback was exercised. A run
 * that could not check one of those exits 1 and names the part it could not
 * check. A readable report with a green exit is how this script spent its life
 * reporting success from a sandbox that had measured nothing.
 */

import { diagnoseScraper } from '../src/server/scrape-diagnostics.js';
import { activeProvider, rankedFreeModels } from '../src/server/openrouter.js';
import { USER_AGENT } from '../src/server/crawler.js';

const arg = (name, fallback = null) => {
  const index = process.argv.indexOf(`--${name}`);
  return index > -1 && process.argv[index + 1] ? process.argv[index + 1] : fallback;
};
const flag = (name) => process.argv.includes(`--${name}`);

const query = arg('query', 'baked beans');
const retailer = arg('retailer');
const pad = (value, width) => String(value).padEnd(width);
const line = (char = '-') => console.log(char.repeat(78));

const report = await diagnoseScraper(query, {
  retailerIds: retailer ? [retailer] : [],
});

const provider = activeProvider();
// rankedFreeModels never throws: an unreadable catalogue comes back empty,
// which is why an empty ladder is a failed check rather than a footnote.
const models = provider && !report.networkBlocked ? await rankedFreeModels() : [];

/**
 * Every reason this run did not verify the scraper. Empty means it did.
 *
 * A shop that refuses is a measurement — the run found out that the shop
 * refuses, which is an answer. A shop this machine never spoke to is not, and
 * neither is a model fallback that was never exercised: those are the two ways
 * this script used to print a full report and exit 0 without having checked
 * anything at all.
 */
const unverified = [];
if (report.networkBlocked) {
  unverified.push('no outbound network from this machine, so no shop was contacted');
} else if (!report.reached) {
  unverified.push('no shop was reached, so nothing was measured');
}
if (!provider) {
  unverified.push('no AI provider configured, so the model fallback was not exercised');
} else if (!report.networkBlocked && !models.length) {
  unverified.push('the model catalogue offered no chat-capable model, so the fallback was not exercised');
}
const verified = unverified.length === 0;

if (flag('json')) {
  console.log(JSON.stringify({
    ...report,
    provider: provider ? { id: provider.id, base: provider.base } : null,
    models,
    verified,
    unverified,
  }, null, 2));
  process.exit(verified ? 0 : 1);
}

console.log(`\nScraper reality check — searching for "${query}"`);
console.log(`User agent: ${USER_AGENT}`);
line('=');

if (report.networkBlocked) {
  console.log('NO OUTBOUND NETWORK FROM THIS MACHINE');
  console.log(`  Control host ${report.control.url} answered ${report.control.status ?? 'nothing'}`);
  if (report.control.note) console.log(`  ${report.control.note}`);
  console.log('');
  console.log(`  ${report.note}`);
  console.log('  Run this again from a machine with ordinary internet access, or open');
  console.log('  /api/integrations/scrape-prices?diagnose=baked+beans on the deployed app.');
} else {
  console.log(`Query ladder: ${report.ladder.map((rung) => `"${rung}"`).join(' → ')}`);
  console.log(`Fetch strategies: ${report.strategies.join(' → ') || '(none)'}`);
  line('=');

  for (const shop of report.shops) {
    process.stdout.write(`${pad(shop.retailer, 16)} `);
    if (shop.status === 'ok') {
      const widened = shop.broadened ? ` (widened to "${shop.searched}")` : '';
      console.log(`OK via ${shop.via}${widened} — £${shop.price.toFixed(2)} "${String(shop.product).slice(0, 44)}" [${shop.method}]`);
    } else if (shop.status === 'declined') {
      console.log(`DECLINED by robots.txt (${shop.robots})`);
    } else if (shop.status === 'no-search-url') {
      console.log(`SKIPPED — ${shop.note || 'no online shelf prices'}`);
    } else if (shop.status === 'network-blocked') {
      console.log('BLOCKED BY THIS NETWORK (not by the shop)');
    } else if (shop.status === 'no-match') {
      // The useful distinction: a page full of the wrong products is not an
      // empty page, and the two need completely different work to fix.
      const best = shop.attempts.filter((a) => a.ok).sort((a, b) => b.parsed - a.parsed)[0];
      console.log(best
        ? `NO MATCH — best attempt ${best.strategy} read ${Math.round(best.bytes / 1024)}KB, parsed ${best.parsed} product(s), 0 matching`
        : 'NO MATCH');
    } else {
      const codes = shop.attempts.filter((a) => !a.ok).map((a) => a.code).join(', ');
      console.log(`${shop.status.toUpperCase()}${codes ? ` — ${codes}` : ''}`);
    }
  }

  line('=');
  console.log(Object.entries(report.tally).map(([k, v]) => `${k}: ${v}`).join('  ·  '));
  console.log(report.hitRate === null
    ? 'Hit rate: not measured — no shop was reached.'
    : `Hit rate: ${report.hitRate}% of the ${report.reached} shop(s) actually reached`
      + (report.broadened ? ` · ${report.broadened} needed a widened search` : ''));
  if (report.skipped.length) console.log(`Skipped for time: ${report.skipped.join(', ')}`);
}

line();
if (!provider) {
  console.log('AI provider: none configured (set NVIDIA_API_KEY or OPENROUTER_API_KEY to enable the model fallback)');
} else {
  console.log(`AI provider: ${provider.id} (${provider.base})`);
  if (report.networkBlocked) console.log('  Not probed — this machine could not reach the model catalogue.');
  else if (!models.length) console.log('  Catalogue returned nothing — check the key and the base URL.');
  else {
    console.log(`  ${models.length} chat-capable models. Top of the ladder:`);
    for (const model of models.slice(0, 5)) console.log(`    ${model}`);
  }
}

line('=');
if (verified) {
  console.log('VERDICT: verified — the web was reached, the shops were measured, and the model fallback answered.');
} else {
  console.log('VERDICT: NOT VERIFIED — this run did not prove the scraper works:');
  for (const reason of unverified) console.log(`  · ${reason}`);
}
line('=');
process.exit(verified ? 0 : 1);
