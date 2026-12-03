import { validateRecipe, forbiddenFor, dayPlan, parseIsoDate, type Recipe } from '@fastself/core';
import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react-native';
import { router } from 'expo-router';
import AiPristanakSheet from '@/app/(sheets)/ai-pristanak';
import AsistentRoute from '@/app/asistent';
import { ToastProvider } from '@/components';
import { consents } from '@/db/repo/consents';
import { at, fixtureSettings, withProviders } from '@/test/utils';

const mockFocus: (() => void)[] = [];
jest.mock('expo-router', () => ({
  router: { push: jest.fn(), back: jest.fn(), replace: jest.fn(), canGoBack: jest.fn(() => true) },
  useFocusEffect: (cb: () => void) => {
    const { useEffect } = jest.requireActual<typeof import('react')>('react');
    useEffect(() => {
      mockFocus.push(cb);
      cb();
    }, [cb]);
  },
}));
jest.mock('@/lib/api', () => {
  const actual = jest.requireActual<typeof import('@/lib/api')>('@/lib/api');
  return { ...actual, suggestMeals: jest.fn(actual.suggestMeals) };
});
jest.mock('@/sync/consents', () => ({
  setConsents: jest.fn(async (changes: Record<string, boolean>) => {
    const { consents: repo } = jest.requireActual<typeof import('@/db/repo/consents')>('@/db/repo/consents');
    for (const [kind, on] of Object.entries(changes)) repo.set(kind as 'ai', on);
    return { ok: true };
  }),
}));

type Api = typeof import('@/lib/api');
const api = () => jest.requireMock<Api>('@/lib/api');
const suggest = () => api().suggestMeals as jest.Mock;

// Wednesday of the Nativity fast: the Orthodox rule gives "voda" (checked against core below).
const VODA = '2026-12-02T16:30';
const open = (patch = {}, now = VODA) =>
  render(
    withProviders(
      <ToastProvider>
        <AsistentRoute />
      </ToastProvider>,
      { settings: fixtureSettings({ orthodox: true, ...patch }), now: at(now) },
    ),
  );
// Word starts only: "pasulja" holds "ulj" but is a bean.
const FORBIDDEN_WORDS = /(?<![\p{L}])(ulj|ulja|rib|mlijek|sir(?![\p{L}])|jaj|mes)/iu;
const toAi = () => fireEvent.press(screen.getByTestId('seg-source-ai'));

beforeEach(() => {
  jest.clearAllMocks();
  mockFocus.length = 0;
  process.env.EXPO_PUBLIC_API_MOCK = '1';
});
afterAll(() => {
  delete process.env.EXPO_PUBLIC_API_MOCK;
});

describe('Asistent', () => {
  it('the test day really is a voda day', () => {
    const plan = dayPlan(parseIsoDate('2026-12-02')!, fixtureSettings({ orthodox: true }));
    expect(plan.level).toBe('voda');
  });

  it('voda day: context and our recipes, none with oil, fish, dairy, egg or meat, steps included', async () => {
    await open();
    expect(screen.getByText('Danas: post na vodi')).toBeTruthy();
    const list = screen.getByTestId('list-ours');
    const cards = within(list).getAllByTestId(/^recipe-[^-]+-toggle$|^recipe-.*-toggle$/);
    expect(cards.length).toBeGreaterThan(0);
    for (const card of cards) await fireEvent.press(card);
    expect(within(list).queryByText(FORBIDDEN_WORDS)).toBeNull();
    expect(within(list).getAllByText(/Provjereno: post na vodi/).length).toBe(cards.length);
  });

  it('a recipe can be opened and reports with its id and the date', async () => {
    await open();
    const first = within(screen.getByTestId('list-ours')).getAllByTestId(/-toggle$/)[0]!;
    await fireEvent.press(first);
    await fireEvent.press(screen.getByText('Prijavi problem sa receptom'));
    expect(router.push).toHaveBeenCalledWith(
      expect.objectContaining({
        pathname: '/(sheets)/prijava-greske',
        params: expect.objectContaining({ date: '2026-12-02', context: 'recipe' }) as unknown,
      }),
    );
  });

  it('Ramadan day offers sehur and iftar, no breakfast', async () => {
    await open({ orthodox: false, ramadan: true }, '2027-02-10T12:00');
    expect(screen.getByTestId('seg-meal-iftar')).toBeTruthy();
    expect(screen.getByTestId('seg-meal-sehur')).toBeTruthy();
    expect(screen.queryByTestId('seg-meal-dorucak')).toBeNull();
  });

  it('no AI call before consent: generate opens the consent sheet, and runs once after the consent', async () => {
    await open();
    await toAi();
    await fireEvent.press(screen.getByTestId('btn-generate'));
    expect(suggest()).not.toHaveBeenCalled();
    expect(router.push).toHaveBeenCalledWith('/(sheets)/ai-pristanak');

    // The user comes back without consent: still nothing sent.
    await act(async () => mockFocus.forEach((cb) => cb()));
    expect(suggest()).not.toHaveBeenCalled();

    await fireEvent.press(screen.getByTestId('btn-generate'));
    consents.set('ai', true);
    await act(async () => mockFocus.forEach((cb) => cb()));
    await waitFor(() => expect(suggest()).toHaveBeenCalledTimes(1));
    expect(await screen.findByTestId('list-ai')).toBeTruthy();
  });

  it('sends only forbidden categories, avoid words, meal and chosen ingredients', async () => {
    await open({ allergies: ['gluten'], customAvoid: ['kiwi'] });
    consents.set('ai', true);
    await toAi();
    await fireEvent.press(screen.getByTestId('chip-ing-krompir'));
    await fireEvent.press(screen.getByTestId('btn-generate'));
    await screen.findByTestId('list-ai');
    const sent = suggest().mock.calls[0]![0] as Record<string, unknown>;
    expect(Object.keys(sent).sort()).toEqual(['avoid', 'forbidden', 'ingredients', 'meal']);
    expect(sent.avoid).toEqual(['kiwi']);
    expect(sent.ingredients).toEqual(['krompir']);
    expect(sent.meal).toBe('rucak');
    expect(sent.forbidden).toEqual(expect.arrayContaining(['ulje', 'riba', 'gluten']));
  });

  it('a forbidden recipe from the mock is never rendered, and nothing on a voda day has oil', async () => {
    await open();
    consents.set('ai', true);
    await toAi();
    await fireEvent.press(screen.getByTestId('btn-generate'));
    const list = await screen.findByTestId('list-ai');

    const result = (await suggest().mock.results[0]!.value) as { ok: true; data: { recipes: Recipe[] } };
    const plan = dayPlan(parseIsoDate('2026-12-02')!, fixtureSettings({ orthodox: true }));
    const forbidden = forbiddenFor(plan, fixtureSettings({ orthodox: true }));
    const bad = result.data.recipes.filter((r) => validateRecipe(r, forbidden, []).length > 0);
    expect(bad.length).toBeGreaterThan(0);
    for (const recipe of bad) {
      expect(screen.queryByText(recipe.title)).toBeNull();
      expect(screen.queryByTestId(`recipe-${recipe.id}`)).toBeNull();
    }
    expect(within(list).getAllByTestId(/-toggle$/).length).toBe(result.data.recipes.length - bad.length);
    expect(screen.getByTestId('ai-rejected')).toBeTruthy();
    for (const card of within(list).getAllByTestId(/-toggle$/)) await fireEvent.press(card);
    expect(within(list).queryByText(FORBIDDEN_WORDS)).toBeNull();
  });

  it('airplane mode: the AI error text and our recipes', async () => {
    suggest().mockResolvedValueOnce({ ok: false, error: 'offline' });
    await open();
    consents.set('ai', true);
    await toAi();
    await fireEvent.press(screen.getByTestId('btn-generate'));
    expect(await screen.findByText('AI trenutno nije dostupan. Evo naših recepata za danas.')).toBeTruthy();
    expect(screen.queryByTestId('list-ai')).toBeNull();
    expect(within(screen.getByTestId('list-ours')).getAllByTestId(/-toggle$/).length).toBeGreaterThan(0);
  });

  it('server fallback is not shown as an AI answer: the AI error text and our recipes', async () => {
    const built = {
      id: 'x',
      title: 'Ugrađeni recept',
      timeMin: 10,
      meals: ['rucak'],
      cats: [],
      ingredients: [],
      steps: [],
    };
    suggest().mockResolvedValueOnce({
      ok: true,
      data: { recipes: [built], rejected: [], fallback: true, provider: 'cloudflare' },
    });
    await open();
    consents.set('ai', true);
    await toAi();
    await fireEvent.press(screen.getByTestId('btn-generate'));
    expect(await screen.findByTestId('ai-error')).toBeTruthy();
    expect(screen.queryByTestId('list-ai')).toBeNull();
    expect(screen.queryByText('Ugrađeni recept')).toBeNull();
    expect(screen.getByTestId('list-ours')).toBeTruthy();
  });

  it('fallback because every AI recipe was rejected: says none passed, shows no built-in as AI', async () => {
    const built = {
      id: 'x',
      title: 'Ugrađeni recept',
      timeMin: 10,
      meals: ['rucak'],
      cats: [],
      ingredients: [],
      steps: [],
    };
    suggest().mockResolvedValueOnce({
      ok: true,
      data: { recipes: [built], rejected: [{ title: 'Riba', reason: 'r' }], fallback: true, provider: 'cloudflare' },
    });
    await open();
    consents.set('ai', true);
    await toAi();
    await fireEvent.press(screen.getByTestId('btn-generate'));
    expect(await screen.findByTestId('ai-rejected')).toBeTruthy();
    expect(screen.getByText(/Nijedan recept nije prošao provjeru/)).toBeTruthy();
    expect(screen.queryByText('Ugrađeni recept')).toBeNull();
  });

  it('rate limit shows the limit text', async () => {
    suggest().mockResolvedValueOnce({ ok: false, error: 'rate_limited' });
    await open();
    consents.set('ai', true);
    await toAi();
    await fireEvent.press(screen.getByTestId('btn-generate'));
    expect(await screen.findByText('Danas si potrošio AI prijedloge. Naši recepti rade bez ograničenja.')).toBeTruthy();
  });

  it('pantry chips never offer a forbidden food, and the payload disclosure shows what is sent', async () => {
    await open({ allergies: ['orasasto'] });
    await toAi();
    expect(screen.queryByTestId('chip-ing-orasi')).toBeNull();
    expect(screen.getByTestId('chip-ing-krompir')).toBeTruthy();
    expect(screen.queryByTestId('payload')).toBeNull();
    await fireEvent.press(screen.getByTestId('btn-payload'));
    expect(within(screen.getByTestId('payload')).getByText(/"locale": "sr-Latn"/)).toBeTruthy();
  });
});

describe('ai-pristanak sheet', () => {
  const sheet = () =>
    render(
      withProviders(
        <ToastProvider>
          <AiPristanakSheet />
        </ToastProvider>,
        { settings: fixtureSettings(), now: at(VODA) },
      ),
    );

  it('names the provider, allows through setConsents and closes', async () => {
    await sheet();
    expect(screen.getByText(/Servis: Cloudflare \(Workers AI\)/)).toBeTruthy();
    expect(consents.get('ai')).toBe(false);
    await fireEvent.press(screen.getByTestId('btn-ai-allow'));
    const { setConsents } = jest.requireMock<typeof import('@/sync/consents')>('@/sync/consents');
    await waitFor(() => expect(setConsents).toHaveBeenCalledWith({ ai: true }));
    expect(consents.get('ai')).toBe(true);
    expect(router.back).toHaveBeenCalled();
  });

  it('"Ne sada" closes without a consent', async () => {
    await sheet();
    await fireEvent.press(screen.getByTestId('btn-ai-deny'));
    expect(router.back).toHaveBeenCalled();
    expect(consents.get('ai')).toBe(false);
  });
});
