
export type BlockSourceEntry = { fileName: string; source: string };

const blockSources = import.meta.glob('./blocks/*.tsx', {
  query: '?raw',
  import: 'default',
  eager: true,
});

const entriesByName = new Map<string, BlockSourceEntry>(
  Object.entries(blockSources).map(([path, source]) => {
    const fileName = path.slice('./blocks/'.length);
    return [fileName, { fileName, source }];
  })
);

export function resolveBlockSource(id: string): BlockSourceEntry | undefined {
  const pascal = `${id
    .split('-')
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join('')}Block.tsx`;
  return entriesByName.get(pascal);
}
