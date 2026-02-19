import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { StepNavigation } from './StepNavigation';

describe('StepNavigation', () => {
  const defaultProps = {
    currentStep: 1,
    isSubmitting: false,
    onPrev: jest.fn(),
    onNext: jest.fn(),
    onSubmit: jest.fn(),
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders Previous and Next buttons on middle step', () => {
    render(<StepNavigation {...defaultProps} />);
    expect(screen.getByText('actions.previous')).toBeInTheDocument();
    expect(screen.getByText('actions.next')).toBeInTheDocument();
  });

  it('hides Previous button on first step', () => {
    render(<StepNavigation {...defaultProps} currentStep={0} />);
    const prevButton = screen.getByText('actions.previous').closest('button');
    expect(prevButton).toHaveClass('invisible');
  });

  it('shows Submit button on last step', () => {
    render(<StepNavigation {...defaultProps} currentStep={2} />);
    expect(screen.getByText('actions.submit')).toBeInTheDocument();
    expect(screen.queryByText('actions.next')).not.toBeInTheDocument();
  });

  it('calls onPrev when Previous is clicked', async () => {
    const user = userEvent.setup();
    render(<StepNavigation {...defaultProps} />);
    await user.click(screen.getByText('actions.previous'));
    expect(defaultProps.onPrev).toHaveBeenCalledTimes(1);
  });

  it('calls onNext when Next is clicked', async () => {
    const user = userEvent.setup();
    render(<StepNavigation {...defaultProps} />);
    await user.click(screen.getByText('actions.next'));
    expect(defaultProps.onNext).toHaveBeenCalledTimes(1);
  });

  it('calls onSubmit when Submit is clicked on last step', async () => {
    const user = userEvent.setup();
    render(<StepNavigation {...defaultProps} currentStep={2} />);
    await user.click(screen.getByText('actions.submit'));
    expect(defaultProps.onSubmit).toHaveBeenCalledTimes(1);
  });

  it('shows loading state when submitting', () => {
    render(<StepNavigation {...defaultProps} currentStep={2} isSubmitting={true} />);
    expect(screen.getByText('status.submitting')).toBeInTheDocument();
    const submitButton = screen.getByText('status.submitting').closest('button');
    expect(submitButton).toBeDisabled();
  });

  it('disables Previous button when submitting', () => {
    render(<StepNavigation {...defaultProps} currentStep={2} isSubmitting={true} />);
    const prevButton = screen.getByText('actions.previous').closest('button');
    expect(prevButton).toBeDisabled();
  });
});
