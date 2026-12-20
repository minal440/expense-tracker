// Shows amounts as Indian rupees, e.g. ₹1,250.00
export function formatMoney(amount) {
  return new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR" }).format(amount);
}

// "2026-12-20T00:00:00.000Z" -> "20 Dec 2026"
export function formatDate(value) {
  return new Date(value).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
}

// Today's date as YYYY-MM-DD, for the date input
export function today() {
  return new Date().toISOString().slice(0, 10);
}
