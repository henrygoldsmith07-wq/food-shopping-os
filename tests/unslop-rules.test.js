import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const read = (file) => readFileSync(file, 'utf8');

describe('unslop UI rules (Henry, 24 Dec 2026)', () => {
  it('rule 1: no coloured left borders on cards, rows or notes', () => {
    for (const file of ['src/components/ShoppingListRow.jsx', 'src/components/DemoWalkthrough.jsx', 'src/app/demo/page.jsx', 'src/app/pricing/page.jsx']) {
      expect(read(file), file).not.toMatch(/border-l-\d/);
    }
  });

  it('rule 2: the demo, pricing and landing pages carry no eyebrow above the h1', () => {
    const demo = read('src/app/demo/page.jsx');
    expect(demo).not.toContain('Forq · instant demo');
    expect(demo).not.toContain('aisle-ready');
    expect(demo).not.toContain('exit anytime');
    expect(demo).not.toContain('starts empty and honest');
    expect(demo).toContain('Tell Forq what you are eating; it works out what to buy; it helps you waste less.');
    const pricing = read('src/app/pricing/page.jsx');
    expect(pricing).not.toContain('Forq · plans');
    const landing = read('src/app/page.jsx');
    expect(landing).not.toContain('>Forq</p>');
    const showcase = read('src/components/OnboardingShowcase.jsx');
    expect(showcase).not.toContain('A calmer way to plan your week');
    expect(showcase).toContain('Good food.');
  });

  it('rule 3: the privacy disclosure expands inside Settings instead of nesting a second dialog', () => {
    const settings = read('src/components/SettingsPanel.jsx');
    expect(settings).not.toContain('<Sheet');
    expect(settings).toContain('aria-expanded={privacyOpen}');
    expect(settings).toContain('<PrivacyPanel inline />');
    expect(read('src/components/ProfileTab.jsx')).toContain('<SettingsPanel />');
  });

  it('rule 2/5: the demo walkthrough card keeps only the text that earns its place', () => {
    const walkthrough = read('src/components/DemoWalkthrough.jsx');
    expect(walkthrough).not.toContain('DEMO_BANNER');
    expect(walkthrough).not.toContain('Copies the 7 dinners + pantry staples');
    expect(walkthrough).toContain('Keeps meals you already planned. Demo receipts stay behind.');
  });

  it('rule 10: the app has one loading skeleton style', () => {
    expect(read('src/index.css')).toContain('.skeleton {');
    for (const file of ['src/App.jsx', 'src/components/LogCapture.jsx', 'src/components/PantryCapture.jsx', 'src/components/PlanGenerator.jsx', 'src/components/RecipeGenerator.jsx']) {
      expect(read(file), file).toContain('skeleton');
    }
  });

  it('records the rules in the repo design notes', () => {
    const rules = read('docs/DESIGN_RULES.md');
    for (const n of ['1.', '2.', '3.', '4.', '5.', '6.', '7.', '8.', '9.', '10.']) expect(rules).toContain(n);
    expect(rules).toContain('No coloured left borders');
    expect(rules).toContain('Never nest modals');
  });

  it('keeps one copy of the rules: DESIGN.md points at DESIGN_RULES.md', () => {
    // Both files carried the ten rules with different wording after #227 and
    // #228; the test only read DESIGN_RULES.md, so the DESIGN.md copy could
    // drift unnoticed. DESIGN.md now points at the one list.
    const design = read('docs/DESIGN.md');
    expect(design).toContain('docs/DESIGN_RULES.md');
    expect(design).not.toContain('1. **No coloured left borders.**');
    expect(design).not.toContain('10. **Use one skeleton.**');
  });
});
