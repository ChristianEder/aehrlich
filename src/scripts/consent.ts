/**
 * Einwilligung für die Karte von OpenStreetMap.
 *
 * Wird nur nach Klick auf „Karte laden“ gespeichert, und zwar im sessionStorage:
 * Sie gilt, bis der Tab geschlossen wird. Der Hinweis vor dem Klick sagt das
 * ausdrücklich (Einwilligung nach § 25 Abs. 1 TDDDG und Art. 6 Abs. 1 lit. a DSGVO).
 * Widerruf jederzeit über „Karte ausblenden“ oder auf der Datenschutzseite.
 */
const CONSENT_KEY = 'aehrlich:karte';

export function hasMapConsent(): boolean {
  try {
    return window.sessionStorage.getItem(CONSENT_KEY) === 'ja';
  } catch {
    return false;
  }
}

export function saveMapConsent() {
  try {
    window.sessionStorage.setItem(CONSENT_KEY, 'ja');
  } catch {
    // Speicher gesperrt: Die Einwilligung gilt dann nur für diese Seite.
  }
}

export function revokeMapConsent() {
  try {
    window.sessionStorage.removeItem(CONSENT_KEY);
  } catch {
    // nichts zu tun
  }
}
