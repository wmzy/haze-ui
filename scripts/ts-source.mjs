import { readFileSync } from 'node:fs';

import ts from 'typescript';

export function parseSource(file) {
  return ts.createSourceFile(
    file,
    readFileSync(file, 'utf8'),
    ts.ScriptTarget.Latest,
    true,
    ts.ScriptKind.TSX
  );
}

export function objectProps(obj) {
  const map = new Map();
  for (const prop of obj.properties) {
    if (ts.isPropertyAssignment(prop))
      map.set(prop.name.text, prop.initializer);
  }
  return map;
}
