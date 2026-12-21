import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { parse } from '@babel/parser';
import { describe, expect, it } from 'vitest';
import { PRODUCT_EVENT_NAMES, PRODUCT_EVENT_PROPERTY_KEYS } from '../src/data/analytics.js';
import { analyticsBatchSchema } from '../src/server/schemas.js';

const sourceFiles = (dir, out = []) => {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) sourceFiles(path, out);
    else if (/\.(js|jsx)$/.test(entry.name)) out.push(path);
  }
  return out;
};

const productEventCalls = (file) => {
  const source = readFileSync(file, 'utf8');
  if (!source.includes('recordProductEvent')) return [];
  const ast = parse(source, { sourceType: 'module', plugins: ['jsx'] });
  const calls = [];
  const visit = (node) => {
    if (!node || typeof node !== 'object') return;
    if (node.type === 'CallExpression'
      && node.callee?.type === 'Identifier'
      && node.callee.name === 'recordProductEvent') {
      const [nameNode, propertiesNode] = node.arguments;
      const properties = [];
      if (propertiesNode?.type === 'ObjectExpression') {
        for (const property of propertiesNode.properties) {
          if (property.type === 'ObjectProperty' && !property.computed) {
            if (property.key.type === 'Identifier') properties.push(property.key.name);
            else if (property.key.type === 'StringLiteral') properties.push(property.key.value);
            else properties.push('<dynamic>');
          } else properties.push('<dynamic>');
        }
      }
      calls.push({
        file,
        name: nameNode?.type === 'StringLiteral' ? nameNode.value : null,
        properties,
      });
    }
    for (const value of Object.values(node)) {
      if (Array.isArray(value)) value.forEach(visit);
      else if (value && typeof value === 'object' && typeof value.type === 'string') visit(value);
    }
  };
  visit(ast.program);
  return calls;
};

const importsProductEvent = (file) => {
  const ast = parse(readFileSync(file, 'utf8'), { sourceType: 'module', plugins: ['jsx'] });
  return ast.program.body.some((node) => node.type === 'ImportDeclaration'
    && node.specifiers.some((specifier) => specifier.type === 'ImportSpecifier'
      && specifier.imported.type === 'Identifier'
      && specifier.imported.name === 'recordProductEvent'));
};

describe('shared product-analytics contract', () => {
  it('accepts every client allowlisted event and property on the server', () => {
    const properties = Object.fromEntries([...PRODUCT_EVENT_PROPERTY_KEYS].map((key) => [key, key === 'count' ? 1 : true]));
    for (const name of PRODUCT_EVENT_NAMES) {
      const result = analyticsBatchSchema.safeParse({ events: [{ name, properties }] });
      expect(result.success, name).toBe(true);
    }
    expect(analyticsBatchSchema.safeParse({ events: [{ name: 'private_event', properties: {} }] }).success).toBe(false);
    expect(analyticsBatchSchema.safeParse({ events: [{ name: 'app_opened', properties: { recipeName: 'private' } }] }).success).toBe(false);
  });

  it('keeps every literal client event and object-literal property inside the shared allowlist', () => {
    const calls = sourceFiles(join(process.cwd(), 'src')).flatMap(productEventCalls);
    expect(calls.length).toBeGreaterThan(0);
    const allowedNames = new Set(PRODUCT_EVENT_NAMES);
    const badNames = calls
      .filter((call) => call.name && !allowedNames.has(call.name))
      .map((call) => `${call.file}: ${call.name}`);
    expect(badNames).toEqual([]);
    const badProperties = calls.flatMap((call) => call.properties
      .filter((key) => !PRODUCT_EVENT_PROPERTY_KEYS.has(key))
      .map((key) => `${call.file}: ${call.name || '<dynamic>'} property ${key}`));
    expect(badProperties).toEqual([]);
    expect(calls.map((call) => call.name)).not.toContain('list_pasted');
  });

  it('imports the analytics recorder in every client file that calls it', () => {
    const missing = sourceFiles(join(process.cwd(), 'src'))
      .filter((file) => productEventCalls(file).length > 0 && !importsProductEvent(file));
    expect(missing).toEqual([]);
  });
});
