/**
 * Formats currency prefix and price amount for sticker display.
 * @param {string} priceText
 * @param {string} priceAmount
 * @returns {string}
 */
export function formatDisplayPrice(priceText, priceAmount) {
  const amount = priceAmount === undefined || priceAmount === null ? "" : String(priceAmount).trim();
  if (!amount) return "";
  const currency = priceText === undefined || priceText === null ? "" : String(priceText).trim();
  return currency ? `${currency} ${amount}` : amount;
}
