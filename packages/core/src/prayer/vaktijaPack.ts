import { z } from 'zod';
import raw from '../../rule-packs/vaktija.v0.1.json';

/** Id of a city or a method: lower-case, digits and hyphens. Reused by settings and the family share. */
export const VaktijaIdSchema = z.string().regex(/^[a-z0-9][a-z0-9-]{0,39}$/);

/** adhan's CalculationMethod names. */
export const ADHAN_BASES = [
  'MuslimWorldLeague',
  'Egyptian',
  'Karachi',
  'UmmAlQura',
  'Dubai',
  'MoonsightingCommittee',
  'NorthAmerica',
  'Kuwait',
  'Qatar',
  'Singapore',
  'Tehran',
  'Turkey',
  'Other',
] as const;

const Offset = z.number().int();

const City = z.strictObject({
  id: VaktijaIdSchema,
  name: z.string().min(1),
  lat: z.number().min(-90).max(90),
  lng: z.number().min(-180).max(180),
  src: z.string(),
});

const Method = z.strictObject({
  id: VaktijaIdSchema,
  name: z.string().min(1),
  base: z.enum(ADHAN_BASES),
  angles: z
    .strictObject({
      fajr: z.number().positive(),
      isha: z.number().positive().optional(),
      ishaInterval: z.number().positive().optional(),
    })
    .refine((a) => (a.isha === undefined) !== (a.ishaInterval === undefined), {
      message: 'exactly one of isha and ishaInterval',
    }),
  offsets: z.strictObject({
    fajr: Offset,
    sunrise: Offset,
    dhuhr: Offset,
    asr: Offset,
    maghrib: Offset,
    isha: Offset,
  }),
  src: z.string(),
});

export const VaktijaPackSchema = z
  .strictObject({
    $comment: z.string(),
    id: z.literal('vaktija'),
    version: z.string(),
    sources: z.record(
      z.string(),
      z.strictObject({
        title: z.string().optional(),
        url: z.string().optional(),
        retrieved: z.string().optional(),
        copy: z.string().optional(),
        ref: z.string().optional(),
        covers: z.string(),
      }),
    ),
    cities: z.array(City).min(1),
    methods: z.array(Method).min(1),
  })
  .superRefine((p, ctx) => {
    const check = (kind: 'cities' | 'methods', required: string) => {
      const rows = p[kind];
      const seen = new Set<string>();
      rows.forEach((r, i) => {
        if (seen.has(r.id)) ctx.addIssue({ code: 'custom', message: `duplicate id ${r.id}`, path: [kind, i, 'id'] });
        seen.add(r.id);
        if (!Object.hasOwn(p.sources, r.src))
          ctx.addIssue({ code: 'custom', message: `unknown source ${r.src}`, path: [kind, i, 'src'] });
      });
      if (!seen.has(required)) ctx.addIssue({ code: 'custom', message: `${required} is required`, path: [kind] });
    };
    check('cities', 'podgorica');
    check('methods', 'izcg');
  });

export type VaktijaPack = z.infer<typeof VaktijaPackSchema>;
export type VaktijaCity = VaktijaPack['cities'][number];
export type VaktijaMethod = VaktijaPack['methods'][number];

/** The pack shipped with the app, parsed at module load. */
export const BUNDLED_VAKTIJA_PACK: VaktijaPack = VaktijaPackSchema.parse(raw);

let active: VaktijaPack = BUNDLED_VAKTIJA_PACK;

/** The active vaktija pack (the bundled one until a downloaded pack replaces it). */
export function getVaktijaPack(): VaktijaPack {
  return active;
}

/** Internal: makes a validated pack the active one. Callers must refill CITIES (see `applyVaktijaPack`). */
export function setActiveVaktijaPack(pack: VaktijaPack): void {
  active = pack;
}
