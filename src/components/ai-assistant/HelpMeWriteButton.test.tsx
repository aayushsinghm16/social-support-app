import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { HelpMeWriteButton } from './HelpMeWriteButton';

describe('HelpMeWriteButton', () => {
  it('renders with "helpMeWrite" label by default', () => {
    render(<HelpMeWriteButton isLoading={false} onClick={jest.fn()} />);
    expect(screen.getByText('helpMeWrite')).toBeInTheDocument();
  });

  it('calls onClick when clicked', async () => {
    const user = userEvent.setup();
    const onClick = jest.fn();
    render(<HelpMeWriteButton isLoading={false} onClick={onClick} />);

    await user.click(screen.getByRole('button'));
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it('shows "generating" text when loading', () => {
    render(<HelpMeWriteButton isLoading={true} onClick={jest.fn()} />);
    expect(screen.getByText('generating')).toBeInTheDocument();
    expect(screen.queryByText('helpMeWrite')).not.toBeInTheDocument();
  });

  it('disables button when isLoading is true', () => {
    render(<HelpMeWriteButton isLoading={true} onClick={jest.fn()} />);
    expect(screen.getByRole('button')).toBeDisabled();
  });

  it('disables button when disabled prop is true', () => {
    render(
      <HelpMeWriteButton isLoading={false} onClick={jest.fn()} disabled={true} />
    );
    expect(screen.getByRole('button')).toBeDisabled();
  });

  it('is not disabled when both isLoading and disabled are false', () => {
    render(
      <HelpMeWriteButton isLoading={false} onClick={jest.fn()} disabled={false} />
    );
    expect(screen.getByRole('button')).not.toBeDisabled();
  });

  it('has type="button" to prevent form submission', () => {
    render(<HelpMeWriteButton isLoading={false} onClick={jest.fn()} />);
    expect(screen.getByRole('button')).toHaveAttribute('type', 'button');
  });
});
