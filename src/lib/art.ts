/**
 * Hilfen für die dekorativen Bildflächen (Karten-Art), solange es keine Fotos gibt.
 * Die Art nutzt nur Markenfarben (brand, brand-soft, accent, ink, surface-muted),
 * nie die Farben der Sicherheitsstufen: Deko darf keine Bedeutung tragen.
 */

/** Icon passend zur Kategorie. Bewusst keine glutenhaltigen Motive (Brot, Pizza, Ähren). */
export function categoryIcon(category: string): string {
  const c = category.toLowerCase();
  if (c.includes('eis')) return 'IceCreamBowl';
  if (c.includes('café') || c.includes('cafe') || c.includes('pâtisserie')) return 'Coffee';
  if (c.includes('vietnam') || c.includes('asiat')) return 'Soup';
  if (c.includes('wirtshaus') || c.includes('biergarten')) return 'TreeDeciduous';
  if (c.includes('griech')) return 'Salad';
  return 'UtensilsCrossed';
}

/** Stabile Zahl aus einem Text, damit jedes Restaurant immer dieselbe Variante bekommt. */
export function seedNumber(text: string): number {
  let hash = 7;
  for (const char of text) hash = (hash * 31 + char.charCodeAt(0)) >>> 0;
  return hash;
}
