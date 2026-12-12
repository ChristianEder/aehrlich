import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { hasMapConsent, revokeMapConsent, saveMapConsent } from './consent';

type Point = {
  id: string;
  name: string;
  level: string;
  levelLabel: string;
  reason: string;
  lat: number;
  lng: number;
  href: string;
};

/** Event, mit dem der Filter der Karte sagt, welche Restaurants sichtbar sind. */
export const FILTER_EVENT = 'restaurants:filter';
export type FilterDetail = { ids: string[] };

// Letzter Filterstand. Wird gemerkt, damit eine später geladene Karte
// gleich nur die gefilterten Restaurants zeigt.
let lastFilter: string[] | null = null;
document.addEventListener(FILTER_EVENT, (event) => {
  lastFilter = (event as CustomEvent<FilterDetail>).detail.ids;
});

function tapSize(): number {
  const value = getComputedStyle(document.documentElement).getPropertyValue('--tap-min');
  return Number.parseInt(value, 10) || 44;
}

function popup(point: Point, root: HTMLElement): HTMLElement {
  const wrap = document.createElement('div');
  wrap.className = 'popup';

  const title = document.createElement('a');
  title.className = 'popup__title text-h3';
  title.href = point.href;
  title.textContent = point.name;

  const badge = root.querySelector<HTMLTemplateElement>(`template[data-badge="${point.level}"]`);

  const reason = document.createElement('p');
  reason.className = 'text-small muted';
  reason.textContent = point.reason;

  wrap.append(title);
  if (badge) wrap.append(badge.content.cloneNode(true));
  wrap.append(reason);
  return wrap;
}

/**
 * Restaurants an derselben Adresse (z. B. zwei Lokale in einem Haus) würden sich
 * genau überdecken. Wir schieben ihre Marker nur in der Darstellung nebeneinander;
 * die Koordinaten bleiben unverändert.
 */
function pixelOffsets(points: Point[], tap: number): Map<string, number> {
  const groups = new Map<string, Point[]>();
  for (const p of points) {
    const key = `${p.lat.toFixed(4)},${p.lng.toFixed(4)}`;
    groups.set(key, [...(groups.get(key) ?? []), p]);
  }
  const offsets = new Map<string, number>();
  for (const group of groups.values()) {
    group.forEach((p, i) => offsets.set(p.id, (i - (group.length - 1) / 2) * tap * 1.1));
  }
  return offsets;
}

type MapHandle = { destroy: () => void };

function createMap(root: HTMLElement, canvas: HTMLElement): MapHandle | null {
  const data = root.querySelector('script[type="application/json"]');
  if (!data?.textContent) return null;

  const points: Point[] = JSON.parse(data.textContent);
  const tap = tapSize();
  const offsets = pixelOffsets(points, tap);

  const map = L.map(canvas, { scrollWheelZoom: false });
  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 19,
    attribution:
      '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap-Mitwirkende</a>',
    referrerPolicy: 'strict-origin-when-cross-origin',
  } as L.TileLayerOptions).addTo(map);
  map.attributionControl.setPrefix(false);

  const markers = new Map<string, L.Marker>();
  for (const point of points) {
    const pin = root.querySelector<HTMLTemplateElement>(`template[data-pin="${point.level}"]`);
    const shift = offsets.get(point.id) ?? 0;
    const icon = L.divIcon({
      html: pin?.innerHTML ?? '',
      className: 'pin-wrap',
      iconSize: [tap, tap],
      iconAnchor: [tap / 2 - shift, tap / 2],
      popupAnchor: [shift, -tap / 2],
    });
    const marker = L.marker([point.lat, point.lng], {
      icon,
      title: `${point.name}: ${point.levelLabel}`,
      alt: `${point.name}: ${point.levelLabel}`,
      keyboard: true,
    });
    marker.bindPopup(() => popup(point, root));
    marker.addTo(map);
    markers.set(point.id, marker);
  }

  const fit = (visible: L.Marker[]) => {
    if (visible.length === 0) return;
    if (visible.length === 1) {
      map.setView(visible[0].getLatLng(), 16);
      return;
    }
    map.fitBounds(L.latLngBounds(visible.map((m) => m.getLatLng())), { padding: [tap, tap] });
  };

  const applyFilter = (ids: string[]) => {
    const visible = new Set(ids);
    const shown: L.Marker[] = [];
    for (const [id, marker] of markers) {
      if (visible.has(id)) {
        marker.addTo(map);
        shown.push(marker);
      } else {
        marker.remove();
      }
    }
    fit(shown);
  };

  // Ein Filter, der vor dem Laden gesetzt wurde, gilt sofort.
  if (lastFilter) applyFilter(lastFilter);
  else fit([...markers.values()]);

  const onFilter = (event: Event) => applyFilter((event as CustomEvent<FilterDetail>).detail.ids);
  document.addEventListener(FILTER_EVENT, onFilter);

  return {
    destroy: () => {
      document.removeEventListener(FILTER_EVENT, onFilter);
      map.remove();
    },
  };
}

/**
 * Ohne Einwilligung: Hinweis mit „Karte laden“. Vorher geht keine Anfrage an die
 * Kachel-Server. Mit Einwilligung (in diesem Tab schon geklickt): Karte lädt sofort.
 */
export function initMaps() {
  document.querySelectorAll<HTMLElement>('[data-map]').forEach((root) => {
    const consent = root.querySelector<HTMLElement>('[data-map-consent]');
    const loadButton = root.querySelector<HTMLButtonElement>('[data-map-load]');
    const loaded = root.querySelector<HTMLElement>('[data-map-loaded]');
    const hideButton = root.querySelector<HTMLButtonElement>('[data-map-hide]');
    const canvas = root.querySelector<HTMLElement>('.map__canvas');
    if (!consent || !loadButton || !loaded || !hideButton || !canvas) return;

    let handle: MapHandle | null = null;

    const show = (focus: boolean) => {
      consent.hidden = true;
      loaded.hidden = false;
      handle = createMap(root, canvas);
      if (focus) canvas.focus();
    };

    const hide = () => {
      handle?.destroy();
      handle = null;
      loaded.hidden = true;
      consent.hidden = false;
      loadButton.focus();
    };

    loadButton.addEventListener('click', () => {
      saveMapConsent();
      show(true);
    });

    hideButton.addEventListener('click', () => {
      revokeMapConsent();
      hide();
    });

    if (hasMapConsent()) show(false);
    else consent.hidden = false;
  });
}
