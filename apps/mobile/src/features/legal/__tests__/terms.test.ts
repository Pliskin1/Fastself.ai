import { TERMS_EFFECTIVE } from '@/config';
import legal from '@/copy/sr/legal';
import { TERMS_SECTIONS } from '../TermsContent';

// The app has no Node types; Jest runs from apps/mobile, so the path is relative to it.
const fs = jest.requireActual<{ readFileSync(file: string, encoding: 'utf8'): string }>('fs');
const md = fs.readFileSync('../../docs/legal/terms.md', 'utf8');
// The Montenegrin part ends at the first rule after its heading.
const sr = md.split('# Uslovi korišćenja, fastself.ai')[1]!.split('\n---')[0]!;
const items = sr
  .split(/^\d+\. /m)
  .slice(1)
  .map((item: string) => item.replace(/\s+/g, ' ').trim());

describe('in-app terms', () => {
  it('say the same as docs/legal/terms.md', () => {
    const app = TERMS_SECTIONS.map((n) => `**${legal[`uslovi.${n}.title`]}.** ${legal[`uslovi.${n}.body`]}`);
    expect(app).toEqual(items);
    expect(sr).toContain(`Važi od: ${TERMS_EFFECTIVE}.`);
  });
});
