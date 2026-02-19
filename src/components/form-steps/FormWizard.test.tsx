import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { FormWizardProvider } from '@/context/FormWizardContext';
import { FormWizard } from './FormWizard';

// Mock next/navigation
jest.mock('next/navigation', () => ({
  useRouter: () => ({
    push: jest.fn(),
  }),
}));

function renderWizard() {
  return render(
    <FormWizardProvider>
      <FormWizard />
    </FormWizardProvider>
  );
}

describe('FormWizard', () => {
  it('renders the progress bar', () => {
    renderWizard();
    expect(screen.getByRole('navigation', { name: /form:wizard.progress/i })).toBeInTheDocument();
  });

  it('starts on Step 1 (Personal Information)', () => {
    renderWizard();
    expect(screen.getByText('personalInfo.title')).toBeInTheDocument();
  });

  it('shows Next button on first step', () => {
    renderWizard();
    expect(screen.getByText('actions.next')).toBeInTheDocument();
  });

  it('hides Previous button on first step', () => {
    renderWizard();
    const prevButton = screen.getByText('actions.previous').closest('button');
    expect(prevButton).toHaveClass('invisible');
  });

  it('does not advance to step 2 when validation fails', async () => {
    const user = userEvent.setup();
    renderWizard();

    // Click next without filling fields
    await user.click(screen.getByText('actions.next'));

    // Should still be on step 1
    expect(screen.getByText('personalInfo.title')).toBeInTheDocument();
  });

  it('advances to step 2 when step 1 is valid', async () => {
    const user = userEvent.setup();
    renderWizard();

    // Fill all step 1 fields
    await user.type(screen.getByLabelText(/personalInfo\.fullName/), 'John Doe');
    await user.type(screen.getByLabelText(/personalInfo\.nationalId/), '1234567890');

    const dobInput = screen.getByLabelText(/personalInfo\.dateOfBirth/);
    await user.type(dobInput, '1990-01-15');

    await user.selectOptions(screen.getByLabelText(/personalInfo\.gender/), 'male');
    await user.type(screen.getByLabelText(/personalInfo\.address/), '123 Main St');
    await user.type(screen.getByLabelText(/personalInfo\.city/), 'Riyadh');
    await user.type(screen.getByLabelText(/personalInfo\.state/), 'Riyadh');
    await user.selectOptions(screen.getByLabelText(/personalInfo\.country/), 'SA');
    await user.type(screen.getByLabelText(/personalInfo\.phone/), '+966501234567');
    await user.type(screen.getByLabelText(/personalInfo\.email/), 'john@example.com');

    await user.click(screen.getByText('actions.next'));

    // Should now be on step 2
    expect(screen.getByText('familyFinancial.title')).toBeInTheDocument();
  });

  it('can navigate back to previous step', async () => {
    const user = userEvent.setup();
    renderWizard();

    // Fill step 1 and advance
    await user.type(screen.getByLabelText(/personalInfo\.fullName/), 'John Doe');
    await user.type(screen.getByLabelText(/personalInfo\.nationalId/), '1234567890');
    await user.type(screen.getByLabelText(/personalInfo\.dateOfBirth/), '1990-01-15');
    await user.selectOptions(screen.getByLabelText(/personalInfo\.gender/), 'male');
    await user.type(screen.getByLabelText(/personalInfo\.address/), '123 Main St');
    await user.type(screen.getByLabelText(/personalInfo\.city/), 'Riyadh');
    await user.type(screen.getByLabelText(/personalInfo\.state/), 'Riyadh');
    await user.selectOptions(screen.getByLabelText(/personalInfo\.country/), 'SA');
    await user.type(screen.getByLabelText(/personalInfo\.phone/), '+966501234567');
    await user.type(screen.getByLabelText(/personalInfo\.email/), 'john@example.com');
    await user.click(screen.getByText('actions.next'));

    // Now on step 2, click Previous
    await user.click(screen.getByText('actions.previous'));

    // Back to step 1
    expect(screen.getByText('personalInfo.title')).toBeInTheDocument();
  });
});
