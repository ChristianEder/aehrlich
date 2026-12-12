/**
 * Lädt alle Restaurants aus src/data/restaurants/*.json und prüft sie
 * beim Build gegen ein Schema. Ein Fehler in einer Datei bricht den
 * Build ab und nennt Datei und Feld.
 */
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { z } from 'zod';
import {
  FEATURES,
  LEVEL_ORDER,
  SOURCE_KINDS,
  VERIFICATION_METHODS,
  type Feature,
  type SourceKind,
  type VerificationMethod,
} from './levels';

const enumOf = <T extends string>(obj: Record<T, unknown>) =>
  z.enum(Object.keys(obj) as [T, ...T[]]);

const sourceSchema = z
  .object({
    id: z.string().regex(/^[a-z0-9-]+$/, 'nur Kleinbuchstaben, Ziffern und Bindestriche'),
    title: z.string().min(3),
    url: z.url(),
    kind: enumOf<SourceKind>(SOURCE_KINDS),
    accessed: z.iso.date(),
  })
  .strict();

const factSchema = z
  .object({
    text: z.string().min(10),
    /** IDs aus `sources`. Leer, wenn es eine eigene Einschätzung ist (z. B. „keine Angabe gefunden“). */
    sources: z.array(z.string()).default([]),
  })
  .strict();

export const restaurantSchema = z
  .object({
    name: z.string().min(2),
    level: z.enum(LEVEL_ORDER),
    /** Ein Satz: warum die Stufe gilt. Steht neben jedem Badge. */
    levelReason: z.string().min(10).max(240),
    category: z.string().min(3),
    district: z.string().min(2),
    address: z
      .object({
        street: z.string().min(3),
        postalCode: z.string().regex(/^\d{5}$/),
        city: z.string().min(2),
      })
      .strict(),
    geo: z
      .object({
        lat: z.number().min(47).max(55.5),
        lng: z.number().min(5.5).max(15.5),
      })
      .strict(),
    website: z.url().optional(),
    /**
     * Foto nur mit geklärten Rechten: eigenes Foto, schriftliche Freigabe des Restaurants
     * oder freie Lizenz. Datei liegt in public/fotos/.
     */
    image: z
      .object({
        file: z.string().regex(/^[a-z0-9-]+\.(jpg|jpeg|png|webp|avif)$/),
        alt: z.string().min(10),
        credit: z.string().min(2),
        license: z.string().min(2),
        sourceUrl: z.url().optional(),
      })
      .strict()
      .optional(),
    summary: z.string().min(10).max(200),
    features: z.array(enumOf<Feature>(FEATURES)).default([]),
    facts: z.array(factSchema).min(1),
    verification: z
      .object({
        date: z.iso.date(),
        method: enumOf<VerificationMethod>(VERIFICATION_METHODS),
      })
      .strict(),
    sources: z.array(sourceSchema).min(1),
  })
  .strict()
  .superRefine((r, ctx) => {
    const ids = r.sources.map((s) => s.id);
    const duplicates = ids.filter((id, i) => ids.indexOf(id) !== i);
    for (const id of duplicates) {
      ctx.addIssue({ code: 'custom', path: ['sources'], message: `Quelle "${id}" ist doppelt.` });
    }
    r.facts.forEach((fact, i) => {
      for (const id of fact.sources) {
        if (!ids.includes(id)) {
          ctx.addIssue({
            code: 'custom',
            path: ['facts', i, 'sources'],
            message: `Quelle "${id}" gibt es nicht in "sources".`,
          });
        }
      }
    });
    // Kurationsregel: „Geprüft sicher“ nie nur auf Aussagen von Gästen stützen.
    if (r.level === 'safe' && !r.sources.some((s) => s.kind === 'betrieb')) {
      ctx.addIssue({
        code: 'custom',
        path: ['level'],
        message: '"safe" braucht mindestens eine Quelle vom Typ "betrieb".',
      });
    }
    // Fotos müssen wirklich im Repo liegen.
    if (r.image && !existsSync(join(process.cwd(), 'public', 'fotos', r.image.file))) {
      ctx.addIssue({ code: 'custom', path: ['image', 'file'], message: `public/fotos/${r.image.file} fehlt.` });
    }
    // Ton-Regel aus dem Design System: nie „100 % sicher“.
    if (/100\s*%\s*sicher/i.test(JSON.stringify(r))) {
      ctx.addIssue({ code: 'custom', path: [], message: 'Schreib nie „100 % sicher“.' });
    }
  });

export type RestaurantData = z.infer<typeof restaurantSchema>;
export type Restaurant = RestaurantData & { id: string };

const files = import.meta.glob<unknown>('../data/restaurants/*.json', {
  eager: true,
  import: 'default',
});

export const restaurants: Restaurant[] = Object.entries(files)
  .map(([path, data]) => {
    const id = path.split('/').pop()!.replace(/\.json$/, '');
    const parsed = restaurantSchema.safeParse(data);
    if (!parsed.success) {
      throw new Error(`Fehler in ${path}:\n${z.prettifyError(parsed.error)}`);
    }
    return { id, ...parsed.data };
  })
  .sort(
    (a, b) =>
      LEVEL_ORDER.indexOf(a.level) - LEVEL_ORDER.indexOf(b.level) ||
      a.name.localeCompare(b.name, 'de'),
  );
