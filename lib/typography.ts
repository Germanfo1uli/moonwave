import Typograf from "typograf";

const formatter = new Typograf({ locale: ["ru", "en-US"] });
const cache = new Map<string, string>();

/** Format interface copy as plain Unicode text; React handles escaping. */
export function typograph(text: string): string {
  const cached = cache.get(text);
  if (cached !== undefined) return cached;
  const result = formatter.execute(text);
  if (cache.size >= 256) cache.clear();
  cache.set(text, result);
  return result;
}
