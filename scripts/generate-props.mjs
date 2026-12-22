#!/usr/bin/env node
import { existsSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';

import ts from 'typescript';

import { defaultRoot, invokedDirectly, runCli, wroteLine } from './cli-utils.mjs';

const OTHER_TYPES = [
  'TreeNodeData',
  'TransferItem',
  'LogEntry',
  'LogLevel',
  'TreeState',
  'SegmentedOption',
  'ChatMessageRole',
];

const kebab = (name) =>
  name
    .replace(/([a-z0-9])([A-Z])/g, '$1-$2')
    .replace(/([A-Z]+)([A-Z][a-z])/g, '$1-$2')
    .toLowerCase();


const listSourceFiles = (dir) =>
  readdirSync(dir, { withFileTypes: true })
    .filter(
      (entry) =>
        entry.isFile() &&
        /\.(ts|tsx)$/.test(entry.name) &&
        !/\.test\.(ts|tsx)$/.test(entry.name) &&
        entry.name !== 'index.ts'
    )
    .map((entry) => path.join(dir, entry.name))
    .sort();

function collectExportedNames(sourceFile) {
  const names = new Set();
  for (const statement of sourceFile.statements) {
    if (ts.isExportDeclaration(statement)) {
      if (statement.exportClause && ts.isNamedExports(statement.exportClause)) {
        for (const element of statement.exportClause.elements) {
          names.add(element.name.text);
        }
      }
    } else if (
      statement.modifiers?.some(
        (modifier) => modifier.kind === ts.SyntaxKind.ExportKeyword
      )
    ) {
      if (ts.isTypeAliasDeclaration(statement)) names.add(statement.name.text);
    }
  }
  return names;
}

function collectValueExports(sourceFile) {
  const names = [];
  for (const statement of sourceFile.statements) {
    if (!ts.isExportDeclaration(statement) || !statement.exportClause) continue;
    if (!ts.isNamedExports(statement.exportClause)) continue;
    if (statement.isTypeOnly || statement.exportClause.isTypeOnly) continue;
    for (const element of statement.exportClause.elements) {
      names.push(element.name.text);
    }
  }
  return names;
}

function rowsForType(checker, srcRoot, aliasDecl) {
  const symbol = checker.getSymbolAtLocation(aliasDecl.name);
  if (!symbol) return [];
  const declared = checker.getDeclaredTypeOfSymbol(symbol);
  const rows = [];
  for (const propSymbol of checker.getPropertiesOfType(declared)) {
    const declaration = propSymbol.declarations?.[0];
    if (!declaration) continue;
    const fileName = path.resolve(declaration.getSourceFile().fileName);
    if (!fileName.startsWith(srcRoot)) continue;
    const annotationType = declaration.type
      ? checker.getTypeAtLocation(declaration.type)
      : undefined;
    const propType =
      annotationType ??
      checker.getNonNullableType(
        checker.getTypeOfSymbolAtLocation(propSymbol, aliasDecl.name)
      );
    rows.push({
      name: propSymbol.name,
      type: checker.typeToString(propType).replace(/"([^"\\]*)"/g, "'$1'"),
      required: (propSymbol.flags & ts.SymbolFlags.Optional) === 0,
    });
  }
  return rows;
}

export function generateProps(rootDir = defaultRoot()) {
  const componentsDir = path.join(rootDir, 'src/lib/components');
  if (!existsSync(componentsDir)) {
    throw new Error(`components directory not found: ${componentsDir}`);
  }

  const dirs = readdirSync(componentsDir, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => path.join(componentsDir, entry.name))
    .filter((dir) => existsSync(path.join(dir, 'index.ts')))
    .sort();

  const rootFiles = dirs.flatMap((dir) => [
    path.join(dir, 'index.ts'),
    ...listSourceFiles(dir),
  ]);

  const configFile = ts.readConfigFile(
    path.join(rootDir, 'tsconfig.json'),
    ts.sys.readFile
  );
  if (configFile.error) {
    throw new Error(
      `failed to read tsconfig.json: ${ts.flattenDiagnosticMessageText(configFile.error.messageText, '\n')}`
    );
  }
  const parsed = ts.parseJsonConfigFileContent(
    configFile.config,
    ts.sys,
    rootDir
  );
  const program = ts.createProgram(rootFiles, {
    ...parsed.options,
    noEmit: true,
    skipLibCheck: true,
  });
  const checker = program.getTypeChecker();
  const srcRoot = path.join(rootDir, 'src') + path.sep;

  const components = {};
  for (const dir of dirs) {
    const dirName = path.basename(dir);
    const barrel = program.getSourceFile(path.join(dir, 'index.ts'));
    if (!barrel) {
      throw new Error(`barrel not in program: ${dirName}/index.ts`);
    }

    const propsTypes = {};
    const otherTypes = {};
    for (const file of listSourceFiles(dir)) {
      const sourceFile = program.getSourceFile(file);
      if (!sourceFile) continue;
      const exportedNames = collectExportedNames(sourceFile);
      for (const statement of sourceFile.statements) {
        if (!ts.isTypeAliasDeclaration(statement)) continue;
        const name = statement.name.text;
        if (!exportedNames.has(name)) continue;
        if (/Props$/.test(name)) {
          propsTypes[name] = rowsForType(checker, srcRoot, statement);
        } else if (OTHER_TYPES.includes(name)) {
          const rows = rowsForType(checker, srcRoot, statement);
          if (rows.length > 0) otherTypes[name] = rows;
        }
      }
    }

    components[dirName] = {
      routeKey: kebab(dirName),
      cssFamily: kebab(dirName),
      imports: collectValueExports(barrel),
      propsTypes: sortedValues(propsTypes),
      otherTypes: sortedValues(otherTypes),
    };
  }

  warnDuplicateTypeNames(components);
  return { components };
}

function sortedValues(map) {
  return Object.fromEntries(
    Object.keys(map)
      .sort()
      .map((key) => [key, map[key]])
  );
}

function warnDuplicateTypeNames(components) {
  const seen = new Map();
  for (const [component, entry] of Object.entries(components)) {
    for (const typeName of [
      ...Object.keys(entry.propsTypes),
      ...Object.keys(entry.otherTypes),
    ]) {
      const previous = seen.get(typeName);
      if (previous && previous !== component) {
        console.warn(
          `generate-props: type ${typeName} exported from both ${previous} and ${component}; docs lookup picks the first`
        );
      }
      seen.set(typeName, component);
    }
  }
}

export function writeProps(rootDir = defaultRoot()) {
  const data = generateProps(rootDir);
  const outDir = path.join(rootDir, 'src/generated');
  const outFile = path.join(outDir, 'props.json');
  const content = `${JSON.stringify(data, null, 2)}\n`;
  mkdirSync(outDir, { recursive: true });
  const unchanged =
    existsSync(outFile) && readTrimmed(outFile) === content.trimEnd();
  if (!unchanged) {
    writeFileSync(outFile, content);
  }
  return {
    changed: !unchanged,
    outFile,
    componentCount: Object.keys(data.components).length,
  };
}

const readTrimmed = (file) =>
  existsSync(file) ? ts.sys.readFile(file)?.trimEnd() ?? '' : '';

if (invokedDirectly(import.meta.url)) {
  runCli('generate-props', (started) => {
    const { changed, outFile, componentCount } = writeProps();
    return `${componentCount} components, ${wroteLine(started, changed, outFile)}`;
  });
}
