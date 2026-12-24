import type { FieldDefinition } from '@/types';

/** Matches {{key}} and {{key:format}}. */
const TOKEN = /\{\{\s*([a-zA-Z][\w]*)\s*(?::\s*([\w-]+)\s*)?\}\}/g;

export const DATE_FORMATS: Record<string, Intl.DateTimeFormatOptions> = {
  full: { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' },
  long: { day: 'numeric', month: 'long', year: 'numeric' },
  short: { day: 'numeric', month: 'short', year: 'numeric' },
  weekday: { weekday: 'long' },
  day: { day: '2-digit' },
  month: { month: 'long' },
  mon: { month: 'short' },
  year: { year: 'numeric' },
};

/** Format an ISO date (yyyy-mm-dd) without time-zone drift. Free text passes through. */
export function formatDate(value: string, format = 'full'): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!m) return value;
  const date = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
  if (format === 'dots') return `${m[3]} . ${m[2]} . ${m[1]}`;
  return new Intl.DateTimeFormat('en-GB', DATE_FORMATS[format] ?? DATE_FORMATS.full)
    .format(date)
    .replace(/^(\w+day) /, '$1, ');
}

/** Format a 24-hour hh:mm as "6:30 PM". Free text passes through. */
export function formatTime(value: string): string {
  const m = /^(\d{1,2}):(\d{2})$/.exec(value);
  if (!m) return value;
  const h = Number(m[1]);
  return `${h % 12 || 12}:${m[2]} ${h < 12 ? 'AM' : 'PM'}`;
}

export function formatField(field: FieldDefinition, format?: string): string {
  const value = field.value.trim();
  if (field.type === 'date') return formatDate(value, format);
  if (field.type === 'time') return formatTime(value);
  return value;
}

/**
 * Fill placeholders. A line whose placeholders are all empty is dropped, so an
 * unused field never leaves a gap or stray punctuation on the card.
 */
export function resolveText(text: string, fields: FieldDefinition[]): string {
  if (!text.includes('{{')) return text;
  const byKey = new Map(fields.map((f) => [f.key, f]));
  const lines: string[] = [];
  for (const line of text.split('\n')) {
    let tokens = 0;
    let filled = 0;
    const out = line.replace(TOKEN, (raw, key: string, format?: string) => {
      const field = byKey.get(key);
      if (!field) return raw;
      tokens += 1;
      const value = formatField(field, format);
      if (value) filled += 1;
      return value;
    });
    if (tokens === 0 || filled > 0) lines.push(out);
  }
  return lines.join('\n');
}

export function placeholderKeys(text: string): string[] {
  return [...text.matchAll(TOKEN)].map((m) => m[1]);
}

/** The key, when the text is nothing but one unformatted placeholder. */
export function solePlaceholder(text: string): string | null {
  const m = /^\{\{\s*([a-zA-Z][\w]*)\s*\}\}$/.exec(text.trim());
  return m ? m[1] : null;
}
