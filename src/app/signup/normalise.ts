export function normaliseName(value: string): string {
  return value.trim().replace(/\s+/g, ' ');
}

export function normaliseEmail(value: string): string {
  return value.trim().toLowerCase();
}
