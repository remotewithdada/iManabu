/** Returns array items with duplicate keys removed, preserving first occurrence order. */
export function uniqueBy<T, TKey>(items: readonly T[], keyOf: (item: T) => TKey): T[] {
  const seen = new Set<TKey>();
  return items.filter((item) => {
    const key = keyOf(item);
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

