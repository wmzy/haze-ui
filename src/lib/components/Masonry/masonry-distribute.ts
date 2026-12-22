export function distributeIndices(
  count: number,
  columns: number,
  estimateHeight: (index: number) => number = () => 1,
): number[][] {
  const cols = Array.from({ length: Math.max(1, columns) }, () => ({
    indices: [] as number[],
    height: 0,
  }));

  for (let index = 0; index < count; index += 1) {
    const shortest = cols.reduce((a, b) => (b.height < a.height ? b : a));
    shortest.indices.push(index);
    shortest.height += Math.max(0, estimateHeight(index));
  }

  return cols.map((col) => col.indices);
}
