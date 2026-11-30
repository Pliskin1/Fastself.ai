import { act, screen, within } from '@testing-library/react-native';
import { SkyBackground } from './SkyBackground';
import { renderUI } from './test-utils';

const hidden = { includeHiddenElements: true };

describe('SkyBackground on the welcome screen', () => {
  beforeEach(() => {
    jest.useFakeTimers({ now: new Date(2026, 11, 2, 12, 0) });
  });
  afterEach(() => {
    jest.useRealTimers();
  });

  it('keeps the stars and the moon out of the layers that fade, and drops old layers', async () => {
    await renderUI(<SkyBackground demoCycle moon />);

    for (let step = 0; step < 6; step += 1) {
      await act(async () => {
        jest.advanceTimersByTime(400);
      });
      expect(screen.getByTestId('sky-stars', hidden)).toHaveStyle({ opacity: 1 });
      expect(screen.getByTestId('sky-moon', hidden)).toHaveStyle({ opacity: 1 });
    }

    const layers = screen.getAllByTestId('sky-layer', hidden);
    expect(layers).toHaveLength(3);
    for (const layer of layers) {
      expect(within(layer).queryByTestId('sky-stars', hidden)).toBeNull();
      expect(within(layer).queryByTestId('sky-moon', hidden)).toBeNull();
    }
  });

  it('draws no moon unless asked for one', async () => {
    await renderUI(<SkyBackground />);
    expect(screen.queryByTestId('sky-moon', hidden)).toBeNull();
  });
});
