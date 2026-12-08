/**
 * The two reality checks, and the exit code that is their whole point.
 *
 * `npm run check:scraper` and `npm run check:monid` cannot go green in CI: a
 * runner has no AI key and no Monid account. What they must do is the
 * opposite — fail when a run could not verify its contract, instead of
 * printing a readable report and exiting 0. Both used to exit 0 in exactly
 * the conditions they exist to catch:
 *
 *   scripts/check-scraper.mjs:60   no outbound network   -> exit 0
 *   scripts/check-scraper.mjs:104  no AI provider        -> exit 0
 *   scripts/check-monid.mjs:93     zero rows returned    -> exit 0
 *
 * Each case forces one of those conditions in a child process and asserts the
 * non-zero exit and the message that explains it. The network cases are forced
 * with a preload fixture (`node --import`), so no case touches the real
 * internet; the Monid cases use a fake CLI behind MONID_CLI_ROOT, the seam the
 * adapter already offers for exactly this.
 */

import { describe, expect, it, beforeAll, afterAll } from 'vitest';
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const NODE = process.execPath;

/**
 * Paths are resolved from the working directory Vitest runs tests in, not from
 * `import.meta.url`: Vitest can hand that a non-file scheme, and a repo path
 * with a space arrives percent-encoded. Either mistake makes Node fail to find
 * the script, which exits 1 on every case and reads as "always fails" — a
 * passing-looking test that asserts nothing.
 */
const scriptPath = (name) => resolve(process.cwd(), 'scripts', name);
const fixtureUrl = (name) => pathToFileURL(resolve(process.cwd(), 'tests', 'fixtures', name)).href;

/** Every credential and seam that would change these scripts' answers. */
const INHERITED_KEYS = [
  'NVIDIA_API_KEY', 'NVIDIA_BASE_URL', 'OPENROUTER_API_KEY', 'OPENROUTER_BASE_URL',
  'MONID_CLI_ROOT', 'MONID_STATE_FILE', 'MONID_DISABLED', 'MONID_FORCE_CONFIGURED', 'MONID_MIN_BALANCE',
];

/**
 * Run a guard script as its own process, exactly as `npm run` would.
 *
 * Spawned as an argument array with no shell: the command string form breaks
 * on the space this repo's own path can contain, and then every case exits 1
 * for the wrong reason. Provider and Monid variables are cleared unless a case
 * sets them, so a developer machine with a key configured cannot turn a
 * "fails without a provider" case green.
 */
const run = (script, { args = [], preload = null, env = {} } = {}) => {
  const argv = preload
    ? ['--import', fixtureUrl(preload), scriptPath(script), ...args]
    : [scriptPath(script), ...args];
  const childEnv = { ...process.env, ...env };
  for (const key of INHERITED_KEYS) if (!(key in env)) delete childEnv[key];
  try {
    const stdout = execFileSync(NODE, argv, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], env: childEnv });
    return { status: 0, stdout };
  } catch (error) {
    return { status: typeof error.status === 'number' ? error.status : 1, stdout: String(error.stdout || '') };
  }
};

describe('check:scraper', () => {
  it('fails when this machine has no outbound network', () => {
    const result = run('check-scraper.mjs', { preload: 'offline-fetch.js' });

    // The report a person reads is unchanged: it still says what is wrong and
    // what to do instead. The exit code now agrees with it.
    expect(result.stdout).toContain('NO OUTBOUND NETWORK FROM THIS MACHINE');
    expect(result.stdout).toContain('VERDICT: NOT VERIFIED');
    expect(result.stdout).toContain('no outbound network from this machine');
    expect(result.status).toBe(1);
  });

  it('fails when no AI provider is configured, even though the shops were reachable', () => {
    const result = run('check-scraper.mjs', { preload: 'reachable-control-fetch.js' });

    expect(result.stdout).toContain('Hit rate:');
    expect(result.stdout).toContain('AI provider: none configured');
    expect(result.stdout).toContain('no AI provider configured');
    expect(result.status).toBe(1);
  });

  it('passes only when the web, the shops and the model catalogue all answered', () => {
    const result = run('check-scraper.mjs', {
      preload: 'reachable-control-fetch.js',
      env: { NVIDIA_API_KEY: 'fixture' },
    });

    expect(result.stdout).toContain('AI provider: nvidia');
    expect(result.stdout).toContain('VERDICT: verified');
    expect(result.status).toBe(0);
  });
});

/**
 * A stand-in for `@monid-ai/cli`, at the path `monidEntry()` looks under
 * MONID_CLI_ROOT. It answers the three calls the adapter makes and nothing
 * else, so a zero-row reply is the endpoint's own answer rather than a
 * failure the script might be reporting for another reason.
 */
const FAKE_CLI = `const args = process.argv.slice(2);
const reply = (value) => process.stdout.write(JSON.stringify(value));
if (args[0] === 'balance') reply({ balance: 42, currency: 'GBP' });
else if (args[0] === 'discover') reply([{ provider: 'acme', endpoint: 'grocery-prices' }]);
else if (args[0] === 'run') reply({ products: process.env.FAKE_MONID_ROWS === '1' ? [{ name: 'Baked Beans 415g', price: 0.35 }] : [] });
else { process.stderr.write('unknown command'); process.exit(2); }
`;

describe('check:monid', () => {
  let root;

  beforeAll(() => {
    root = mkdtempSync(join(tmpdir(), 'forq-guard-monid-'));
    const dist = join(root, 'node_modules', '@monid-ai', 'cli', 'dist');
    mkdirSync(dist, { recursive: true });
    writeFileSync(join(dist, 'index.js'), FAKE_CLI);
  });

  afterAll(() => {
    rmSync(root, { recursive: true, force: true });
  });

  // A state file per case: the adapter persists the shape it learned and the
  // last balance it read, and neither should carry between cases.
  const monidEnv = (rows) => ({
    MONID_CLI_ROOT: root,
    MONID_STATE_FILE: join(root, `state-${rows}.json`),
    FAKE_MONID_ROWS: rows ? '1' : '0',
  });

  it('fails when the endpoint accepts the shape but returns no rows', () => {
    const result = run('check-monid.mjs', { env: monidEnv(0) });

    expect(result.stdout).toContain('Rows:     0 attributed to "baked beans"');
    expect(result.stdout).toContain('VERDICT: NOT VERIFIED');
    expect(result.stdout).toContain('returned no price');
    expect(result.status).toBe(1);
  });

  it('passes when a row is attributed to the item', () => {
    const result = run('check-monid.mjs', { env: monidEnv(1) });

    expect(result.stdout).toContain('VERDICT: verified');
    expect(result.status).toBe(0);
  });

  it('reports the same verdict in --json mode', () => {
    const empty = run('check-monid.mjs', { args: ['--json'], env: monidEnv(0) });
    expect(empty.status).toBe(1);

    const priced = run('check-monid.mjs', { args: ['--json'], env: monidEnv(1) });
    expect(priced.status).toBe(0);
  });
});
