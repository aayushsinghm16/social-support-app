import { render, screen } from '@testing-library/react';
import { ProgressBar } from './ProgressBar';

describe('ProgressBar', () => {
  it('renders step counter text', () => {
    render(<ProgressBar currentStep={0} completedSteps={[]} />);
    // Translation mock returns the key, so check the key pattern
    expect(screen.getByText(/form:wizard.step/)).toBeInTheDocument();
  });

  it('renders progress bar with correct aria attributes', () => {
    render(<ProgressBar currentStep={1} completedSteps={[0]} />);
    const progressbar = screen.getByRole('progressbar');
    expect(progressbar).toBeInTheDocument();
  });

  it('marks current step with aria-current', () => {
    const { container } = render(<ProgressBar currentStep={1} completedSteps={[0]} />);
    const currentStepDot = container.querySelector('[aria-current="step"]');
    expect(currentStepDot).toBeInTheDocument();
  });

  it('renders step indicators for all steps', () => {
    const { container } = render(<ProgressBar currentStep={0} completedSteps={[]} />);
    // Should render 3 step dots (one per FORM_STEPS)
    const stepDots = container.querySelectorAll('.rounded-full.flex.items-center');
    expect(stepDots.length).toBe(3);
  });
});
