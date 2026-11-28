/**
 * Splits a price string from `pricing` into number + currency symbol, so the
 * number can be set big (Anton) and the symbol small. Formatting only — the
 * amount is exactly the one core computed.
 */
export function priceParts(amount: string | number, currency: string, locale: string): { num: string; sym: string } {
  const n = Number(amount);
  const parts = new Intl.NumberFormat(locale === "ar" ? "ar-u-nu-latn" : "en-US", {
    style: "currency",
    currency,
    maximumFractionDigits: n % 1 === 0 ? 0 : 2,
  }).formatToParts(n);
  const num = parts
    .filter((x) => x.type === "integer" || x.type === "group" || x.type === "decimal" || x.type === "fraction")
    .map((x) => x.value)
    .join("");
  const sym = parts.find((x) => x.type === "currency")?.value ?? currency;
  return { num, sym };
}
