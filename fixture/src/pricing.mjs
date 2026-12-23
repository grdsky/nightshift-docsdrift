export function calculateTotal(items) {
  return items.reduce((sum, item) => sum + item.price * item.qty, 0);
}

export function applyDiscount(total, percent) {
  return total * (1 - percent / 100);
}

// TODO: support multi-currency rounding before the next release
export function formatMoney(amount) {
  return `$${amount.toFixed(2)}`;
}
