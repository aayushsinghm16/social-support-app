import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import type { PersonalInfoData } from '@/types/form';
import { personalInfoSchema } from '@/validations/personalInfo.schema';
import { PersonalInfoStep } from './PersonalInfoStep';

function Wrapper() {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<PersonalInfoData>({
    resolver: zodResolver(personalInfoSchema),
    defaultValues: {
      fullName: '',
      nationalId: '',
      dateOfBirth: '',
      gender: '',
      address: '',
      city: '',
      state: '',
      country: '',
      phone: '',
      email: '',
    },
  });

  return (
    <form onSubmit={handleSubmit(() => {})}>
      <PersonalInfoStep register={register} errors={errors} />
      <button type="submit">Validate</button>
    </form>
  );
}

describe('PersonalInfoStep', () => {
  it('renders the step title', () => {
    render(<Wrapper />);
    expect(screen.getByText('personalInfo.title')).toBeInTheDocument();
  });

  it('renders the subtitle', () => {
    render(<Wrapper />);
    expect(screen.getByText('personalInfo.subtitle')).toBeInTheDocument();
  });

  it('renders all form fields', () => {
    render(<Wrapper />);
    expect(screen.getByLabelText(/personalInfo\.fullName/)).toBeInTheDocument();
    expect(screen.getByLabelText(/personalInfo\.nationalId/)).toBeInTheDocument();
    expect(screen.getByLabelText(/personalInfo\.dateOfBirth/)).toBeInTheDocument();
    expect(screen.getByLabelText(/personalInfo\.gender/)).toBeInTheDocument();
    expect(screen.getByLabelText(/personalInfo\.address/)).toBeInTheDocument();
    expect(screen.getByLabelText(/personalInfo\.city/)).toBeInTheDocument();
    expect(screen.getByLabelText(/personalInfo\.state/)).toBeInTheDocument();
    expect(screen.getByLabelText(/personalInfo\.country/)).toBeInTheDocument();
    expect(screen.getByLabelText(/personalInfo\.phone/)).toBeInTheDocument();
    expect(screen.getByLabelText(/personalInfo\.email/)).toBeInTheDocument();
  });

  it('shows required indicators', () => {
    render(<Wrapper />);
    const requiredMarkers = screen.getAllByText('*');
    expect(requiredMarkers.length).toBe(10);
  });

  it('displays validation errors on submit', async () => {
    const user = userEvent.setup();
    render(<Wrapper />);

    await user.click(screen.getByText('Validate'));

    // Should show error messages for required fields
    const errors = await screen.findAllByRole('alert');
    expect(errors.length).toBeGreaterThan(0);
  });

  it('allows user input', async () => {
    const user = userEvent.setup();
    render(<Wrapper />);
    const nameInput = screen.getByLabelText(/personalInfo\.fullName/);
    await user.type(nameInput, 'Jane');
    expect(nameInput).toHaveValue('Jane');
  });
});
