import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Textarea } from './Textarea';

describe('Textarea', () => {
  it('renders a textarea element', () => {
    render(<Textarea placeholder="Write here" />);
    expect(screen.getByPlaceholderText('Write here')).toBeInTheDocument();
  });

  it('accepts user input', async () => {
    const user = userEvent.setup();
    render(<Textarea placeholder="Write here" />);

    const textarea = screen.getByPlaceholderText('Write here');
    await user.type(textarea, 'Hello World');
    expect(textarea).toHaveValue('Hello World');
  });

  it('applies error styles when hasError is true', () => {
    render(<Textarea hasError placeholder="Error field" />);
    const textarea = screen.getByPlaceholderText('Error field');
    expect(textarea).toHaveClass('border-destructive');
    expect(textarea).toHaveAttribute('aria-invalid', 'true');
  });

  it('handles disabled state', () => {
    render(<Textarea disabled placeholder="Disabled" />);
    expect(screen.getByPlaceholderText('Disabled')).toBeDisabled();
  });
});
