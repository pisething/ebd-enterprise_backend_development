export function fieldLabel(key: string): string {
  const words = key.replace(/([a-z0-9])([A-Z])/g, '$1 $2').toLowerCase();
  return words.charAt(0).toUpperCase() + words.slice(1).replace(/\bid\b/g, 'ID');
}

export function cellText(value: unknown): string {
  if (value == null) {
    return '—';
  }
  return typeof value === 'object' ? JSON.stringify(value) : String(value);
}

export function isStatusField(key: string): boolean {
  return key === 'active' || key.toLowerCase().endsWith('status');
}
