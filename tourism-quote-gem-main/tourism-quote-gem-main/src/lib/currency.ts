export type MonedaVisual = 'USD' | 'PEN';

export interface CurrencyConversionResult {
  precioUsd: number;
  appliedRate: number;
}

export function normalizePriceToUsd(
  precioOriginal: number,
  currencyOriginal: MonedaVisual,
  exchangeRate: number
): CurrencyConversionResult {
  if (currencyOriginal === 'USD') {
    return { precioUsd: precioOriginal, appliedRate: 1 };
  }
  return {
    precioUsd: precioOriginal / exchangeRate,
    appliedRate: exchangeRate,
  };
}

export function convertForDisplay(
  precioUsd: number,
  monedaVisual: MonedaVisual,
  exchangeRate: number | null
): number {
  if (monedaVisual === 'PEN' && exchangeRate) {
    return precioUsd * exchangeRate;
  }
  return precioUsd;
}

export function getCurrencySymbol(moneda: MonedaVisual): string {
  return moneda === 'PEN' ? 'S/.' : '$';
}

export function formatPrice(
  precioUsd: number,
  monedaVisual: MonedaVisual,
  exchangeRate: number | null,
  decimals: number = 2
): string {
  const value = convertForDisplay(precioUsd, monedaVisual, exchangeRate);
  const symbol = getCurrencySymbol(monedaVisual);
  return `${symbol} ${value.toFixed(decimals)}`;
}
