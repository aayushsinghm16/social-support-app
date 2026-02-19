import { render, screen } from '@testing-library/react';
import { FormField } from './FormField';

describe('FormField', () => {
  it('renders label and children', () => {
    render(
      <FormField label="Full Name" htmlFor="name">
        <input id="name" />
      </FormField>
    );
    expect(screen.getByText('Full Name')).toBeInTheDocument();
    expect(screen.getByRole('textbox')).toBeInTheDocument();
  });

  it('shows required indicator when required', () => {
    render(
      <FormField label="Email" htmlFor="email" required>
        <input id="email" />
      </FormField>
    );
    expect(screen.getByText('*')).toBeInTheDocument();
  });

  it('shows error message when provided', () => {
    render(
      <FormField label="Name" htmlFor="name" error="Name is required">
        <input id="name" />
      </FormField>
    );
    expect(screen.getByRole('alert')).toHaveTextContent('Name is required');
  });

  it('shows hint when no error', () => {
    render(
      <FormField label="Name" htmlFor="name" hint="Enter your full legal name">
        <input id="name" />
      </FormField>
    );
    expect(screen.getByText('Enter your full legal name')).toBeInTheDocument();
  });

  it('hides hint when error is present', () => {
    render(
      <FormField label="Name" htmlFor="name" error="Required" hint="This is a hint">
        <input id="name" />
      </FormField>
    );
    expect(screen.queryByText('This is a hint')).not.toBeInTheDocument();
    expect(screen.getByRole('alert')).toHaveTextContent('Required');
  });
});
