import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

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

function initMap(root: HTMLElement, canvas: HTMLElement) {
  const data = root.querySelector('script[type="application/json"]');
  if (!data?.textContent) return;

  const points: Point[] = JSON.parse(data.textContent);
  const tap = tapSize();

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
    const icon = L.divIcon({
      html: pin?.innerHTML ?? '',
      className: 'pin-wrap',
      iconSize: [tap, tap],
      iconAnchor: [tap / 2, tap / 2],
      popupAnchor: [0, -tap / 2],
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

  document.addEventListener(FILTER_EVENT, (event) => {
    applyFilter((event as CustomEvent<FilterDetail>).detail.ids);
  });

  return map;
}

/**
 * Zeigt zuerst den Hinweis mit „Karte laden“. Erst nach dem Klick lädt Leaflet
 * die Kacheln von OpenStreetMap. Die Einwilligung gilt nur für diesen Seitenaufruf;
 * es wird nichts im Browser gespeichert.
 */
export function initMaps() {
  document.querySelectorAll<HTMLElement>('[data-map]').forEach((root) => {
    const consent = root.querySelector<HTMLElement>('[data-map-consent]');
    const button = root.querySelector<HTMLButtonElement>('[data-map-load]');
    const canvas = root.querySelector<HTMLElement>('.map__canvas');
    if (!consent || !button || !canvas) return;

    consent.hidden = false;
    button.addEventListener(
      'click',
      () => {
        consent.hidden = true;
        canvas.hidden = false;
        const map = initMap(root, canvas);
        map?.getContainer().focus();
      },
      { once: true },
    );
  });
}
