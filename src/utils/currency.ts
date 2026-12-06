/**
 * Format an amount in Sri Lankan Rupees (Rs.) with thousand separators.
 */
export function formatLKR(amount: number): string {
  const rounded = Math.round(amount);
  return `Rs. ${rounded.toLocaleString('en-LK')}`;
}
