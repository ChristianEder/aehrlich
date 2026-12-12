import { VERIFICATION_METHODS, type VerificationMethod } from './levels';

const monthYear = new Intl.DateTimeFormat('de-DE', { month: 'long', year: 'numeric' });
const fullDate = new Intl.DateTimeFormat('de-DE', { day: 'numeric', month: 'long', year: 'numeric' });

// Mittag statt Mitternacht, damit Zeitzonen das Datum nicht verschieben.
const toDate = (iso: string) => new Date(`${iso}T12:00:00`);

/** „Online geprüft im Dezember 2026“ */
export function verifiedText(v: { date: string; method: VerificationMethod }): string {
  return `${VERIFICATION_METHODS[v.method]} im ${monthYear.format(toDate(v.date))}`;
}

/** „12. Dezember 2026“ */
export function formatDate(iso: string): string {
  return fullDate.format(toDate(iso));
}

/** Link-Pfad mit Basis-URL (GitHub Pages liegt unter /aehrlich/). */
export function url(path: string): string {
  const base = import.meta.env.BASE_URL.replace(/\/$/, '');
  return `${base}${path.startsWith('/') ? path : `/${path}`}`;
}
