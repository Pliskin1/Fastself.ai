import { resetReferenceData, setReferenceData } from '@fastself/core';
import { fireEvent, render, screen } from '@testing-library/react-native';
import VaktijaScreen from '@/app/vaktija';
import { at, fixtureSettings, withProviders } from '@/test/utils';
import pack from '../../../../../../packages/core/rule-packs/vaktija.v0.1.json';

const mwl = pack.methods.find((m) => m.id === 'mwl')!;

afterEach(() => resetReferenceData());

test('a city and a method that arrive in a newer vaktija pack appear in the lists', async () => {
  // withProviders opens the test database, which installs the bundled packs, so the newer pack goes in after it.
  const ui = withProviders(<VaktijaScreen />, { settings: fixtureSettings(), now: at('2026-12-10T12:00') });
  const installed = setReferenceData({
    vaktija: {
      ...pack,
      version: '9.0',
      cities: [...pack.cities, { ...pack.cities[0], id: 'gusinje', name: 'Gusinje' }],
      methods: [...pack.methods, { ...mwl, id: 'novi', name: 'Nova metoda' }],
    },
  });
  expect(installed).toEqual(['vaktija']);

  await render(ui);

  await fireEvent.press(screen.getByTestId('btn-change-city'));
  expect(screen.getByTestId('chip-city-gusinje')).toBeTruthy();
  expect(screen.getByTestId('radio-method-novi')).toBeTruthy();
  expect(screen.getByText('Nova metoda')).toBeTruthy();
});
