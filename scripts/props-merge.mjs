
export const typeEntries = (entry) => [
  ...Object.entries(entry.propsTypes ?? {}).sort(([a], [b]) =>
    a < b ? -1 : 1
  ),
  ...Object.entries(entry.otherTypes ?? {}).sort(([a], [b]) =>
    a < b ? -1 : 1
  ),
];

export function mergeRows(
  generatedRows,
  docRows = [],
  { required = false } = {}
) {
  const docsByName = new Map(docRows.map((row) => [row.name, row]));
  const rows = generatedRows.map((row) => {
    const doc = docsByName.get(row.name);
    docsByName.delete(row.name);
    return {
      name: row.name,
      type: row.type,
      ...(required ? { required: row.required ?? false } : {}),
      default: doc?.default,
      description: doc?.description ?? '',
    };
  });
  for (const doc of docRows) {
    if (!docsByName.has(doc.name)) continue;
    rows.push({
      name: doc.name,
      type: doc.type ?? '—',
      ...(required ? { required: false } : {}),
      default: doc.default,
      description: doc.description ?? '',
    });
  }
  return rows;
}
