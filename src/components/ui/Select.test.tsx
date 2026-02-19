import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Select } from './Select';

const options = [
  { value: 'a', label: 'Option A' },
  { value: 'b', label: 'Option B' },
  { value: 'c', label: 'Option C' },
];

describe('Select', () => {
  it('renders all options', () => {
    render(<Select options={options} aria-label="Test select" />);
    expect(screen.getByRole('combobox')).toBeInTheDocument();
    expect(screen.getAllByRole('option')).toHaveLength(3);
  });

  it('renders placeholder option when provided', () => {
    render(<Select options={options} placeholder="Choose one" aria-label="Test select" />);
    expect(screen.getAllByRole('option')).toHaveLength(4);
    expect(screen.getByText('Choose one')).toBeInTheDocument();
  });

  it('handles selection change', async () => {
    const user = userEvent.setup();
    const handleChange = jest.fn();
    render(<Select options={options} onChange={handleChange} aria-label="Test select" />);

    await user.selectOptions(screen.getByRole('combobox'), 'b');
    expect(handleChange).toHaveBeenCalled();
  });

  it('applies error styles when hasError is true', () => {
    render(<Select options={options} hasError aria-label="Test select" />);
    expect(screen.getByRole('combobox')).toHaveClass('border-destructive');
    expect(screen.getByRole('combobox')).toHaveAttribute('aria-invalid', 'true');
  });
});
