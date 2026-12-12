/**
 * Sicherheitsstufen laut Design System „Ährlich“.
 * Eine Stufe wird immer als Badge mit Farbe + Icon + Wort gezeigt.
 */
export const LEVEL_ORDER = ['safe', 'caution', 'risk'] as const;
export type Level = (typeof LEVEL_ORDER)[number];

export type LevelIcon = 'ShieldCheck' | 'TriangleAlert' | 'CircleX';

export const LEVELS: Record<
  Level,
  { label: string; icon: LevelIcon; summary: string; criteria: string[] }
> = {
  safe: {
    label: 'Geprüft sicher',
    icon: 'ShieldCheck',
    summary:
      'Das ganze Angebot ist glutenfrei, oder der Betrieb belegt eine strikte Trennung.',
    criteria: [
      'Der Betrieb sagt selbst, dass sein ganzes Angebot glutenfrei ist.',
      'Oder er belegt eine strikte Trennung: eigene Zubereitung, eigene Fritteuse, geschultes Personal.',
      'Mindestens eine Angabe stammt vom Betrieb selbst, nicht nur von Gästen.',
    ],
  },
  caution: {
    label: 'Mit Vorsicht',
    icon: 'TriangleAlert',
    summary:
      'Es gibt glutenfreie Gerichte, aber eine gemeinsame Küche oder offene Fragen.',
    criteria: [
      'Es gibt glutenfreie Gerichte, und das Team kennt Zöliakie.',
      'Die Küche bereitet aber auch Gerichte mit Gluten zu.',
      'Einzelne Schutzmaßnahmen sind belegt, andere nicht. Wir sagen dir, welche fehlen.',
    ],
  },
  risk: {
    label: 'Nicht empfohlen',
    icon: 'CircleX',
    summary:
      'Glutenfrei wird angeboten, aber es gibt Hinweise auf Gluten im Essen.',
    criteria: [
      'Der Betrieb bietet „glutenfrei“ an.',
      'Es gibt aber belegte Hinweise auf Gluten im Essen, zum Beispiel eine gemeinsame Fritteuse.',
      'Wir zeigen solche Orte, damit du nicht selbst suchen musst.',
    ],
  },
};

export const VERIFICATION_METHODS = {
  online: 'Online geprüft',
  anfrage: 'Beim Betrieb nachgefragt',
  besuch: 'Vor Ort geprüft',
} as const;
export type VerificationMethod = keyof typeof VERIFICATION_METHODS;

export const SOURCE_KINDS = {
  betrieb: 'Angabe des Betriebs',
  presse: 'Presse',
  community: 'Erfahrungen von Gästen',
} as const;
export type SourceKind = keyof typeof SOURCE_KINDS;

export const FEATURES = {
  'komplett-glutenfrei': 'Ganzes Angebot glutenfrei',
  'getrennte-zubereitung': 'Getrennte Zubereitung',
  'eigener-ofen': 'Eigener Ofen für Glutenfreies',
  kennzeichnung: 'Glutenfreies auf der Karte markiert',
  'glutenfreies-bier': 'Glutenfreies Bier',
} as const;
export type Feature = keyof typeof FEATURES;
