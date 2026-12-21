export function formatNumber(value: number | undefined, fractionDigits = 0): string {
  const amount = Number.isFinite(value) ? Number(value) : 0;
  return amount.toLocaleString("zh-TW", {
    minimumFractionDigits: fractionDigits,
    maximumFractionDigits: fractionDigits,
  });
}

export function formatSignedNumber(value: number | undefined, fractionDigits = 0): string {
  const amount = Number.isFinite(value) ? Number(value) : 0;
  const formatted = formatNumber(Math.abs(amount), fractionDigits);
  if (amount > 0) {
    return `+${formatted}`;
  }
  if (amount < 0) {
    return `-${formatted}`;
  }
  return formatNumber(0, fractionDigits);
}

export function formatPercent(value: number | undefined): string {
  const amount = Number.isFinite(value) ? Number(value) : 0;
  const formatted = formatNumber(Math.abs(amount), 2);
  if (amount > 0) {
    return `+${formatted}%`;
  }
  if (amount < 0) {
    return `-${formatted}%`;
  }
  return "0.00%";
}

export function pnlTone(value: number | undefined): "up" | "down" | "flat" {
  const amount = Number.isFinite(value) ? Number(value) : 0;
  if (amount > 0) {
    return "up";
  }
  if (amount < 0) {
    return "down";
  }
  return "flat";
}
