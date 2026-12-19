export type CardNetwork = "Visa" | "Mastercard" | "RuPay" | null;

export function isValidUpiId(value: string): boolean {
  return /^[a-zA-Z0-9._-]{2,}@[a-zA-Z]{2,}$/.test(value.trim());
}

export function formatCardNumber(raw: string): string {
  const digits = raw.replace(/\D/g, "").slice(0, 16);
  return digits.replace(/(.{4})/g, "$1 ").trim();
}

export function detectCardNetwork(formattedOrRaw: string): CardNetwork {
  const digits = formattedOrRaw.replace(/\D/g, "");
  if (!digits) return null;
  if (/^4/.test(digits)) return "Visa";
  if (/^(5[1-5]|2[2-7])/.test(digits)) return "Mastercard";
  if (/^(60|65|81|82|508)/.test(digits)) return "RuPay";
  return null;
}

export function formatExpiry(raw: string): string {
  const digits = raw.replace(/\D/g, "").slice(0, 4);
  if (digits.length <= 2) return digits;
  return `${digits.slice(0, 2)}/${digits.slice(2)}`;
}

export function isValidExpiry(value: string): boolean {
  const match = /^(\d{2})\/(\d{2})$/.exec(value.trim());
  if (!match) return false;
  const month = Number(match[1]);
  const year = 2000 + Number(match[2]);
  if (month < 1 || month > 12) return false;

  const now = new Date();
  const currentYear = now.getFullYear();
  const currentMonth = now.getMonth() + 1;
  return year > currentYear || (year === currentYear && month >= currentMonth);
}

export function isValidCardForm(card: {
  number: string;
  expiry: string;
  cvv: string;
  name: string;
}): boolean {
  const digits = card.number.replace(/\D/g, "");
  return (
    digits.length === 16 &&
    isValidExpiry(card.expiry) &&
    /^\d{3}$/.test(card.cvv.trim()) &&
    card.name.trim().length >= 2
  );
}
