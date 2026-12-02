/** Turns a MetaKeywords translation value into a keywords string, whatever shape it arrives in. */
export function joinKeywords(value: unknown): string {
  if (Array.isArray(value)) return value.join(", ");
  if (typeof value === "string") return value;
  return "";
}
