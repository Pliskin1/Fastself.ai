import { z } from 'zod';
import pack from '../../rule-packs/islamic.v0.1.json';

const Range = z.tuple([z.number().int().min(1).max(30), z.number().int().min(1).max(30)]);
const Row = {
  id: z.string(),
  name: z.string(),
  m: z.number().int().min(1).max(12).optional(),
  d: Range.optional(),
  src: z.string(),
};
const Exclude = z.strictObject({ ...Row, fastAllowed: z.boolean() });
const Suggest = z.strictObject({ ...Row, wd: z.array(z.number().int().min(0).max(6)).min(1).optional() });

const IsoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);

export const IslamicPackSchema = z.strictObject({
  $comment: z.string(),
  id: z.string(),
  version: z.string(),
  authority: z.string(),
  sources: z.record(
    z.string(),
    z.union([
      z.strictObject({ title: z.string(), url: z.string(), retrieved: z.string(), copy: z.string() }),
      z.strictObject({ ref: z.string(), covers: z.string() }),
    ]),
  ),
  monthStarts: z
    .array(
      z.strictObject({
        hijri: z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/),
        start: IsoDate,
        src: z.string(),
        from: z.string(),
      }),
    )
    .min(1),
  voluntary: z.strictObject({ exclude: z.array(Exclude), suggest: z.array(Suggest) }),
});

export type IslamicPack = z.infer<typeof IslamicPackSchema>;

let cached: IslamicPack | null = null;
let active: IslamicPack | null = null;

/** Parses the bundled Islamic calendar data once, on first use. */
export function getBundledIslamicPack(): IslamicPack {
  cached ??= IslamicPackSchema.parse(pack);
  return cached;
}

/** The active Islamic pack: the bundled one until a downloaded pack replaces it. */
export function getIslamicPack(): IslamicPack {
  return active ?? getBundledIslamicPack();
}

/** Internal: makes a validated pack the active one; null goes back to the bundled pack. */
export function setActiveIslamicPack(p: IslamicPack | null): void {
  active = p;
}

export const ISLAMIC_PACK_VERSION: string = pack.version;
