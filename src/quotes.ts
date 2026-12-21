export interface TwseQuote {
  z?: string;
  pz?: string;
  y?: string;
}

function parsePositivePrice(value: string | undefined): number | undefined {
  if (!value || value === "-") {
    return undefined;
  }
  const price = Number.parseFloat(value);
  return Number.isFinite(price) && price > 0 ? price : undefined;
}

export function parseTwsePrice(quote: TwseQuote | undefined): number | undefined {
  if (!quote) {
    return undefined;
  }
  return parsePositivePrice(quote.z) ?? parsePositivePrice(quote.pz) ?? parsePositivePrice(quote.y);
}
