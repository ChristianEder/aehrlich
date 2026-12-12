import { FILTER_EVENT, type FilterDetail } from './map';

/**
 * Filter für die Restaurantliste: Stufen-Chips und „Nur komplett glutenfrei“.
 * Stufen-Chips: Ist keiner gewählt, gelten alle Stufen. Wer einen Chip antippt,
 * sieht nur diese Stufe (mehrere Chips: diese Stufen).
 * Blendet Karten in der Liste aus und sagt der Karte per Event, welche Marker sichtbar sind.
 */
export function initFilter() {
  const root = document.querySelector<HTMLElement>('[data-filter]');
  if (!root) return;
  root.hidden = false;

  const levelChips = [...root.querySelectorAll<HTMLButtonElement>('[data-level-chip]')];
  const featureChip = root.querySelector<HTMLButtonElement>('[data-feature-chip]');
  const items = [...document.querySelectorAll<HTMLElement>('[data-restaurant]')];
  const count = document.querySelector<HTMLElement>('[data-count]');
  const empty = document.querySelector<HTMLElement>('[data-empty]');
  const reset = document.querySelector<HTMLButtonElement>('[data-reset]');

  const pressed = (chip: HTMLElement | null) => chip?.getAttribute('aria-pressed') === 'true';

  function apply() {
    const chosen = levelChips.filter(pressed);
    const levels = new Set((chosen.length > 0 ? chosen : levelChips).map((chip) => chip.dataset.levelChip));
    const feature = pressed(featureChip) ? featureChip?.dataset.featureChip : undefined;
    const ids: string[] = [];

    for (const item of items) {
      const features = (item.dataset.features ?? '').split(' ');
      const show = levels.has(item.dataset.level) && (!feature || features.includes(feature));
      item.hidden = !show;
      if (show) ids.push(item.dataset.restaurant!);
    }

    if (count) count.textContent = ids.length === 1 ? '1 Restaurant' : `${ids.length} Restaurants`;
    if (empty) empty.hidden = ids.length > 0;
    document.dispatchEvent(new CustomEvent<FilterDetail>(FILTER_EVENT, { detail: { ids } }));
  }

  for (const chip of [...levelChips, featureChip]) {
    chip?.addEventListener('click', () => {
      chip.setAttribute('aria-pressed', String(!pressed(chip)));
      apply();
    });
  }

  reset?.addEventListener('click', () => {
    levelChips.forEach((chip) => chip.setAttribute('aria-pressed', 'false'));
    featureChip?.setAttribute('aria-pressed', 'false');
    apply();
  });

  apply();
}
