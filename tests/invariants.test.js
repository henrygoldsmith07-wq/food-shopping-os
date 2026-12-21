import { readFileSync, readdirSync } from 'node:fs';
import { extname, join } from 'node:path';
import { parse } from '@babel/parser';
import { describe, expect, it } from 'vitest';

const sourceRoot = join(process.cwd(), 'src');
const files = (directory) => readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
  const path = join(directory, entry.name);
  if (entry.isDirectory()) return files(path);
  return ['.js', '.jsx'].includes(extname(entry.name)) ? [path] : [];
});

const walk = (node, visit, ancestors = []) => {
  if (!node || typeof node !== 'object') return;
  visit(node, ancestors);
  for (const value of Object.values(node)) {
    if (Array.isArray(value)) value.forEach((child) => walk(child, visit, [...ancestors, node]));
    else if (value?.type) walk(value, visit, [...ancestors, node]);
  }
};

const nameOf = (opening) => opening?.name?.name || '';
const attributesOf = (opening) => opening.attributes.filter((attribute) => attribute.type === 'JSXAttribute');
const hasAttribute = (opening, name) => attributesOf(opening).some((attribute) => attribute.name.name === name);
const interactive = (opening) => {
  const name = nameOf(opening);
  return name === 'button'
    || name === 'select'
    || name === 'textarea'
    || (name === 'input' && !hasAttribute(opening, 'type'))
    || (name === 'a' && hasAttribute(opening, 'href'))
    || (name === 'Card' && hasAttribute(opening, 'onClick'));
};

describe('merge-conflict tripwires', () => {
  it('keeps source modules within the 500-line boundary', () => {
    const oversized = files(sourceRoot).flatMap((path) => {
      const count = readFileSync(path, 'utf8').split(/\r?\n/).length;
      return count > 500 ? [`${path}: ${count} lines`] : [];
    });
    expect(oversized).toEqual([]);
  });

  it('has no duplicate JSX attributes or nested interactive controls', () => {
    const violations = [];
    for (const path of files(sourceRoot)) {
      const ast = parse(readFileSync(path, 'utf8'), { sourceType: 'module', plugins: ['jsx'] });
      walk(ast, (node, ancestors) => {
        if (node.type !== 'JSXOpeningElement') return;
        const names = attributesOf(node).map((attribute) => attribute.name.name);
        const duplicates = names.filter((name, index) => names.indexOf(name) !== index);
        if (duplicates.length) violations.push(`${path}: duplicate ${[...new Set(duplicates)].join(', ')}`);
        if (!interactive(node)) return;
        const nested = ancestors.some((ancestor) =>
          ancestor.type === 'JSXElement'
          && ancestor.openingElement !== node
          && interactive(ancestor.openingElement));
        if (nested) violations.push(`${path}: nested interactive <${nameOf(node)}>`);
      });
    }
    expect(violations).toEqual([]);
  });

  it('keeps live announcements atomic and avoids nested live regions', () => {
    const violations = [];
    let liveRegions = 0;
    for (const path of files(sourceRoot)) {
      const ast = parse(readFileSync(path, 'utf8'), { sourceType: 'module', plugins: ['jsx'] });
      walk(ast, (node, ancestors) => {
        if (node.type !== 'JSXOpeningElement') return;
        const attributes = attributesOf(node);
        const role = attributes.find((attribute) => attribute.name.name === 'role');
        const ariaLive = attributes.find((attribute) => attribute.name.name === 'aria-live');
        const isLive = Boolean(ariaLive)
          || role?.value?.value === 'status'
          || role?.value?.value === 'alert'
          || role?.value?.value === 'log';
        if (!isLive) return;
        liveRegions += 1;
        const nested = ancestors.some((ancestor) => {
          if (ancestor.type !== 'JSXElement' || ancestor.openingElement === node) return false;
          const parentAttributes = attributesOf(ancestor.openingElement);
          return parentAttributes.some((attribute) => attribute.name.name === 'aria-live')
            || parentAttributes.some((attribute) =>
              attribute.name.name === 'role' && ['status', 'alert', 'log'].includes(attribute.value?.value));
        });
        if (nested) violations.push(`${path}: nested live region`);
      });
    }
    expect(violations).toEqual([]);
    // Every live region in the app, counted by this test itself. The number was
    // originally written as a guess (21) in the initial import, which never ran
    // the suite — the real count has always been 23, so `main` shipped red.
    // Raise this only alongside a commit that adds an announcement, and say in
    // the message which surface it belongs to; the point is that a new one gets
    // reviewed, not that the number stays put.
    // 24: Week templates announces save/apply/delete results (WeekTemplates.jsx).
    // 26: sign-in and password-reset errors are announced (AccountSignIn.jsx, reset-password/ResetPasswordForm.jsx).
    // 27: "Check before you shop" announces each Got enough / Buy it answer (ShopChecks.jsx).
    // 28: holding a row for a top-up announces which row moved (ShopLater)
    // 29: saving or removing a recipe note is announced (RecipeJournal.jsx)
    // 30: onboarding step changes are announced and move focus (Onboarding.jsx)
    // 31-32: demo step title and action result are announced (DemoWalkthrough.jsx)
    // 33: cook mode announces finished timers and hands-free step changes (CookMode.jsx)
    // 34: stepper values announce their new number (ui.jsx Stepper)
    // 35: command-palette result count is announced (GlobalLauncher.jsx)
    // 36: the rewritten onboarding announces its step number (Onboarding.jsx)
    // 37-39: header sync status, live-price errors and shared form errors are
    // reviewed additions (AppHeader.jsx, LivePriceCheck.jsx, ui.jsx FormError).
    // Shared Toast replaces the separate app and undo regions, so the reviewed
    // net total is 38 rather than 39.
    expect(liveRegions).toBeLessThanOrEqual(38);
  });

  it('keeps one page-level heading per primary screen', () => {
    const screens = ['HomeTab.jsx', 'PlanTab.jsx', 'LogTab.jsx', 'ShopTab.jsx', 'RecipesTab.jsx'];
    const violations = screens.flatMap((file) => {
      const source = readFileSync(join(sourceRoot, 'components', file), 'utf8');
      const count = (source.match(/<h1\b/g) || []).length;
      return count > 1 ? [`${file}: ${count} h1 elements`] : [];
    });
    expect(violations).toEqual([]);
  });

  it('ships a static launch shell before the client root', () => {
    const page = readFileSync(join(sourceRoot, 'app', 'page.jsx'), 'utf8');
    expect(page.indexOf('<LaunchShell />')).toBeLessThan(page.indexOf('<ClientRoot />'));
  });
});
