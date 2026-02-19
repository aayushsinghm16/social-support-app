import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import type { FamilyFinancialData } from '@/types/form';
import { familyFinancialSchema } from '@/validations/familyFinancial.schema';
import { FamilyFinancialStep } from './FamilyFinancialStep';

function Wrapper() {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FamilyFinancialData>({
    resolver: zodResolver(familyFinancialSchema),
    defaultValues: {
      maritalStatus: '',
      numberOfDependents: '' as unknown as number,
      employmentStatus: '',
      currency: '',
      monthlyIncome: '' as unknown as number,
      housingStatus: '',
    },
  });

  return (
    <form onSubmit={handleSubmit(() => {})}>
      <FamilyFinancialStep register={register} errors={errors} />
      <button type="submit">Validate</button>
    </form>
  );
}

describe('FamilyFinancialStep', () => {
  it('renders the step title', () => {
    render(<Wrapper />);
    expect(screen.getByText('familyFinancial.title')).toBeInTheDocument();
  });

  it('renders the subtitle', () => {
    render(<Wrapper />);
    expect(screen.getByText('familyFinancial.subtitle')).toBeInTheDocument();
  });

  it('renders all form fields', () => {
    render(<Wrapper />);
    expect(screen.getByLabelText(/familyFinancial\.maritalStatus/)).toBeInTheDocument();
    expect(screen.getByLabelText(/familyFinancial\.numberOfDependents/)).toBeInTheDocument();
    expect(screen.getByLabelText(/familyFinancial\.employmentStatus/)).toBeInTheDocument();
    expect(screen.getByLabelText(/familyFinancial\.currency/)).toBeInTheDocument();
    expect(screen.getByLabelText(/familyFinancial\.monthlyIncome/)).toBeInTheDocument();
    expect(screen.getByLabelText(/familyFinancial\.housingStatus/)).toBeInTheDocument();
  });

  it('shows required indicators', () => {
    render(<Wrapper />);
    const requiredMarkers = screen.getAllByText('*');
    expect(requiredMarkers.length).toBe(6);
  });

  it('displays validation errors on submit', async () => {
    const user = userEvent.setup();
    render(<Wrapper />);

    await user.click(screen.getByText('Validate'));

    const errors = await screen.findAllByRole('alert');
    expect(errors.length).toBeGreaterThan(0);
  });

  it('allows user input', async () => {
    const user = userEvent.setup();
    render(<Wrapper />);
    await user.selectOptions(
      screen.getByLabelText(/familyFinancial\.maritalStatus/),
      'married'
    );
    expect(screen.getByLabelText(/familyFinancial\.maritalStatus/)).toHaveValue('married');
  });
});
