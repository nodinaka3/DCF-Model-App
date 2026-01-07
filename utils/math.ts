export const formatCurrency = (value: number, decimals: number = 2, suffix: string = 'M') => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(value) + (suffix ? ` ${suffix}` : '');
};

export const formatPercent = (value: number, decimals: number = 2) => {
  return new Intl.NumberFormat('en-US', {
    style: 'percent',
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(value / 100);
};

export const parseRawNumber = (str: string): number => {
  // Remove non-numeric chars except dot and minus
  const cleaned = str.replace(/[^0-9.-]/g, '');
  return parseFloat(cleaned) || 0;
};
