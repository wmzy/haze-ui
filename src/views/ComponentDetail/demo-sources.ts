
export type DemoEntry = { fileName: string; source: string };

const demoSources = import.meta.glob('./demos/*.tsx', {
  query: '?raw',
  import: 'default',
  eager: true,
});

function demoFileName(route: string): string {
  const componentName = `${route
    .split('-')
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join('')}Demo`;
  return `${componentName}.tsx`;
}

const demoEntriesByName = new Map<string, DemoEntry>(
  Object.entries(demoSources).map(([path, source]) => {
    const fileName = path.slice('./demos/'.length);
    return [fileName.toLowerCase(), { fileName, source }];
  })
);

export function resolveDemo(name: string): DemoEntry | undefined {
  return demoEntriesByName.get(demoFileName(name).toLowerCase());
}
