import { render, screen } from '@testing-library/react-native';
import { Footer } from '../ProfilContent';

const mockUpdates = { isEmbeddedLaunch: true, updateId: null as string | null };
jest.mock('expo-updates', () => ({
  get isEmbeddedLaunch() {
    return mockUpdates.isEmbeddedLaunch;
  },
  get updateId() {
    return mockUpdates.updateId;
  },
}));

describe('Profil footer: running update', () => {
  it('says the bundle is the built-in one when no update was downloaded', async () => {
    mockUpdates.isEmbeddedLaunch = true;
    mockUpdates.updateId = '0194a7c2-1111-4222-8333-944455556666';
    await render(<Footer />);
    expect(screen.getByTestId('update-label')).toHaveTextContent('Ažuriranje: ugrađeno u aplikaciju');
  });

  it('says the same where updates are off and there is no id (development)', async () => {
    mockUpdates.isEmbeddedLaunch = true;
    mockUpdates.updateId = null;
    await render(<Footer />);
    expect(screen.getByTestId('update-label')).toHaveTextContent('Ažuriranje: ugrađeno u aplikaciju');
  });

  it('shows a short id of the downloaded update', async () => {
    mockUpdates.isEmbeddedLaunch = false;
    mockUpdates.updateId = '0194a7c2-1111-4222-8333-944455556666';
    await render(<Footer />);
    expect(screen.getByTestId('update-label')).toHaveTextContent('Ažuriranje 0194a7c2');
  });

  it('falls back to the built-in text if an update has no id', async () => {
    mockUpdates.isEmbeddedLaunch = false;
    mockUpdates.updateId = null;
    await render(<Footer />);
    expect(screen.getByTestId('update-label')).toHaveTextContent('Ažuriranje: ugrađeno u aplikaciju');
  });
});
