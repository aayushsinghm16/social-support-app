import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { RestorePrompt } from './RestorePrompt';

/* ---------- mocks ---------- */

jest.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string) => {
      const map: Record<string, string> = {
        'persistence.restoreTitle': 'Continue Previous Application?',
        'persistence.restoreMessage': 'We found a saved application.',
        'persistence.restoreYes': 'Continue',
        'persistence.restoreNo': 'Start Fresh',
      };
      return map[key] ?? key;
    },
    i18n: { language: 'en' },
  }),
}));

/* ---------- tests ---------- */

describe('RestorePrompt', () => {
  const onRestore = jest.fn();
  const onDiscard = jest.fn();

  beforeEach(() => {
    onRestore.mockClear();
    onDiscard.mockClear();
  });

  it('renders the title and message', () => {
    render(<RestorePrompt onRestore={onRestore} onDiscard={onDiscard} />);

    expect(
      screen.getByText('Continue Previous Application?')
    ).toBeInTheDocument();
    expect(
      screen.getByText('We found a saved application.')
    ).toBeInTheDocument();
  });

  it('renders Continue and Start Fresh buttons', () => {
    render(<RestorePrompt onRestore={onRestore} onDiscard={onDiscard} />);

    expect(screen.getByRole('button', { name: 'Continue' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Start Fresh' })).toBeInTheDocument();
  });

  it('calls onRestore when Continue is clicked', async () => {
    const user = userEvent.setup();
    render(<RestorePrompt onRestore={onRestore} onDiscard={onDiscard} />);

    await user.click(screen.getByRole('button', { name: 'Continue' }));
    expect(onRestore).toHaveBeenCalledTimes(1);
  });

  it('calls onDiscard when Start Fresh is clicked', async () => {
    const user = userEvent.setup();
    render(<RestorePrompt onRestore={onRestore} onDiscard={onDiscard} />);

    await user.click(screen.getByRole('button', { name: 'Start Fresh' }));
    expect(onDiscard).toHaveBeenCalledTimes(1);
  });

  it('has role="alert" for screen reader announcement', () => {
    render(<RestorePrompt onRestore={onRestore} onDiscard={onDiscard} />);
    expect(screen.getByRole('alert')).toBeInTheDocument();
  });
});
