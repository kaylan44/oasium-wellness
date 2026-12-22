/** First value of each parameter of the address bar. */
export function singleValues(params: Record<string, string | string[] | undefined>) {
  return Object.fromEntries(
    Object.entries(params).map(([name, value]) => [name, Array.isArray(value) ? value[0] : value]),
  ) as Record<string, string | undefined>;
}

/** The value when it is one of the known keys. */
export const pick = <T extends object>(value: string | undefined, known: T) =>
  value !== undefined && Object.hasOwn(known, value) ? (value as keyof T) : undefined;

export function pageNumber(value: string | undefined) {
  const page = Number(value);
  return Number.isInteger(page) && page > 0 && page < 10_000 ? page : 1;
}

export function queryString(values: Record<string, string | number | undefined>) {
  const query = new URLSearchParams();
  for (const [name, value] of Object.entries(values)) if (value) query.set(name, String(value));
  return query.size ? `?${query}` : "";
}
