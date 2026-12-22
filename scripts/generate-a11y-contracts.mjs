#!/usr/bin/env node
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';

import ts from 'typescript';

import { defaultRoot, invokedDirectly, runCli, wroteLine } from './cli-utils.mjs';

const CANONICAL_KEYS = [
  'ArrowUp',
  'ArrowDown',
  'ArrowLeft',
  'ArrowRight',
  'PageUp',
  'PageDown',
  'Home',
  'End',
  'Enter',
  'Escape',
  'Tab',
  'Backspace',
  'Delete',
  ' ',
];

const KEY_BY_LOWER = new Map(CANONICAL_KEYS.map((key) => [key.toLowerCase(), key]));
KEY_BY_LOWER.set('space', ' ');

const canonicalKey = (name) => KEY_BY_LOWER.get(name.trim().toLowerCase());

const USER_EVENT_RECEIVERS = /^(user|userEvent)$/;

function registersTest(call) {
  let callee = call.expression;
  const NON_REGISTERING = new Set([
    'describe',
    'beforeEach',
    'afterEach',
    'beforeAll',
    'afterAll',
  ]);
  while (
    ts.isCallExpression(callee) ||
    ts.isPropertyAccessExpression(callee)
  ) {
    if (
      ts.isPropertyAccessExpression(callee) &&
      NON_REGISTERING.has(callee.name.text)
    ) {
      return false;
    }
    callee = callee.expression;
  }
  if (!ts.isIdentifier(callee) || !/^(f?it|test)$/.test(callee.text)) {
    return false;
  }
  const first = call.arguments[0];
  return (
    first !== undefined &&
    (ts.isStringLiteral(first) ||
      ts.isNoSubstitutionTemplateLiteral(first) ||
      ts.isTemplateExpression(first))
  );
}

function scanTestFile(sourceFile) {
  const roles = new Set();
  const aria = new Set();
  const keys = new Set();
  let testCount = 0;

  const addKey = (spelling) => {
    const canonical = canonicalKey(spelling);
    if (canonical !== undefined) keys.add(canonical);
  };

  const visit = (node) => {
    if (ts.isCallExpression(node)) {
      const callee = node.expression;

      const byRoleName = ts.isPropertyAccessExpression(callee)
        ? callee.name.text
        : ts.isIdentifier(callee)
          ? callee.text
          : '';
      if (byRoleName.endsWith('ByRole')) {
        const first = node.arguments[0];
        if (first !== undefined && ts.isStringLiteral(first)) {
          roles.add(first.text);
        }
      }

      if (
        ts.isPropertyAccessExpression(callee) &&
        callee.name.text === 'toHaveAttribute'
      ) {
        const first = node.arguments[0];
        if (
          first !== undefined &&
          ts.isStringLiteral(first) &&
          first.text.startsWith('aria-')
        ) {
          aria.add(first.text);
        }
      }

      if (
        ts.isPropertyAccessExpression(callee) &&
        callee.name.text === 'tab' &&
        ts.isIdentifier(callee.expression) &&
        USER_EVENT_RECEIVERS.test(callee.expression.text)
      ) {
        keys.add('Tab');
      }

      if (
        ts.isPropertyAccessExpression(callee) &&
        (callee.name.text === 'keyboard' || callee.name.text === 'type')
      ) {
        for (const arg of node.arguments) {
          if (!ts.isStringLiteral(arg)) continue;
          for (const token of arg.text.matchAll(/\{([^{}]*)\}/g)) {
            addKey(token[1].trim() === '' ? ' ' : token[1]);
          }
          if (callee.name.text === 'keyboard') {
            const bare = arg.text.replace(/\{[^{}]*\}/g, '');
            if (bare.includes(' ')) keys.add(' ');
          }
        }
      }

      if (registersTest(node)) testCount += 1;
    }

    if (ts.isJsxAttribute(node) && node.name.text === 'role') {
      const tag = node.parent?.tagName;
      if (
        tag !== undefined &&
        ts.isIdentifier(tag) &&
        /^[a-z]/.test(tag.text)
      ) {
        const init = node.initializer;
        if (init !== undefined && ts.isStringLiteral(init)) {
          roles.add(init.text);
        }
      }
    }

    if (
      ts.isPropertyAssignment(node) &&
      ts.isIdentifier(node.name) &&
      node.name.text === 'key' &&
      ts.isStringLiteral(node.initializer)
    ) {
      addKey(node.initializer.text);
    }

    ts.forEachChild(node, visit);
  };

  visit(sourceFile);
  return {
    roles: [...roles].sort(),
    aria: [...aria].sort(),
    keys: [...keys].sort(),
    testCount,
  };
}

function listComponentTests(rootDir) {
  const componentsDir = path.join(rootDir, 'src/lib/components');
  if (!existsSync(componentsDir)) {
    throw new Error(
      `generate-a11y-contracts: ${componentsDir} not found — run from the repo root`
    );
  }
  return readdirSync(componentsDir, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => ({
      component: entry.name,
      files: readdirSync(path.join(componentsDir, entry.name), {
        withFileTypes: true,
      })
        .filter(
          (file) => file.isFile() && /\.test\.tsx?$/.test(file.name)
        )
        .map((file) => path.join(componentsDir, entry.name, file.name))
        .sort(),
    }))
    .filter(({ files }) => files.length > 0)
    .sort((a, b) => a.component.localeCompare(b.component));
}

export function generateA11yContracts(rootDir = defaultRoot()) {
  const components = listComponentTests(rootDir).map(
    ({ component, files }) => {
      const roles = new Set();
      const aria = new Set();
      const keys = new Set();
      let testCount = 0;
      for (const file of files) {
        const sourceFile = ts.createSourceFile(
          file,
          readFileSync(file, 'utf8'),
          ts.ScriptTarget.Latest,
          true,
          /\.tsx$/.test(file) ? ts.ScriptKind.TSX : ts.ScriptKind.TS
        );
        const found = scanTestFile(sourceFile);
        for (const role of found.roles) roles.add(role);
        for (const name of found.aria) aria.add(name);
        for (const key of found.keys) keys.add(key);
        testCount += found.testCount;
      }
      return {
        component,
        roles: [...roles].sort(),
        aria: [...aria].sort(),
        keys: [...keys].sort(),
        testCount,
      };
    }
  );
  if (components.length === 0) {
    throw new Error(
      'generate-a11y-contracts: no component test files under src/lib/components — nothing to extract'
    );
  }
  return { generatedAt: new Date().toISOString(), components };
}

export function writeA11yContracts(rootDir = defaultRoot()) {
  const data = generateA11yContracts(rootDir);
  const outDir = path.join(rootDir, 'src/generated');
  const outFile = path.join(outDir, 'a11y-contracts.json');

  let changed = true;
  if (existsSync(outFile)) {
    try {
      const previous = JSON.parse(readFileSync(outFile, 'utf8'));
      if (
        JSON.stringify(previous.components) === JSON.stringify(data.components)
      ) {
        changed = false;
      }
    } catch {
    }
  }
  if (changed) {
    mkdirSync(outDir, { recursive: true });
    writeFileSync(outFile, `${JSON.stringify(data, null, 2)}\n`);
  }
  return { changed, outFile, componentCount: data.components.length };
}

if (invokedDirectly(import.meta.url)) {
  runCli('generate-a11y-contracts', (started) => {
    const { changed, outFile, componentCount } = writeA11yContracts();
    return `${componentCount} components, ${wroteLine(started, changed, outFile)}`;
  });
}
