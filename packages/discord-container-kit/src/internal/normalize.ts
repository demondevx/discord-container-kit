/**
 * Flattens variadic or single-array inputs (`fn(a, b)` or `fn([a, b])`).
 */
export function normalizeRestOrArray<T>(items: readonly (T | readonly T[])[]): T[] {
  const result: T[] = [];
  for (const item of items) {
    if (Array.isArray(item)) {
      result.push(...(item as readonly T[]));
    } else {
      result.push(item as T);
    }
  }
  return result;
}
