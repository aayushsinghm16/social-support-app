import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { FormWizardProvider, useFormWizard } from './FormWizardContext';

function TestComponent() {
  const {
    currentStep,
    completedSteps,
    isSubmitting,
    isSubmitted,
    nextStep,
    prevStep,
    goToStep,
    completeStep,
    setSubmitting,
    setSubmitted,
    resetWizard,
  } = useFormWizard();

  return (
    <div>
      <span data-testid="step">{currentStep}</span>
      <span data-testid="completed">{JSON.stringify(completedSteps)}</span>
      <span data-testid="submitting">{String(isSubmitting)}</span>
      <span data-testid="submitted">{String(isSubmitted)}</span>
      <button onClick={nextStep}>Next</button>
      <button onClick={prevStep}>Prev</button>
      <button onClick={() => goToStep(2)}>Go to 2</button>
      <button onClick={() => completeStep(0)}>Complete 0</button>
      <button onClick={() => setSubmitting(true)}>Set Submitting</button>
      <button onClick={setSubmitted}>Set Submitted</button>
      <button onClick={resetWizard}>Reset</button>
    </div>
  );
}

describe('FormWizardContext', () => {
  it('starts at step 0', () => {
    render(
      <FormWizardProvider>
        <TestComponent />
      </FormWizardProvider>
    );
    expect(screen.getByTestId('step')).toHaveTextContent('0');
  });

  it('navigates to next step', async () => {
    const user = userEvent.setup();
    render(
      <FormWizardProvider>
        <TestComponent />
      </FormWizardProvider>
    );

    await user.click(screen.getByText('Next'));
    expect(screen.getByTestId('step')).toHaveTextContent('1');
  });

  it('navigates to previous step', async () => {
    const user = userEvent.setup();
    render(
      <FormWizardProvider>
        <TestComponent />
      </FormWizardProvider>
    );

    await user.click(screen.getByText('Next'));
    await user.click(screen.getByText('Prev'));
    expect(screen.getByTestId('step')).toHaveTextContent('0');
  });

  it('does not go below step 0', async () => {
    const user = userEvent.setup();
    render(
      <FormWizardProvider>
        <TestComponent />
      </FormWizardProvider>
    );

    await user.click(screen.getByText('Prev'));
    expect(screen.getByTestId('step')).toHaveTextContent('0');
  });

  it('does not exceed max steps', async () => {
    const user = userEvent.setup();
    render(
      <FormWizardProvider>
        <TestComponent />
      </FormWizardProvider>
    );

    await user.click(screen.getByText('Next'));
    await user.click(screen.getByText('Next'));
    await user.click(screen.getByText('Next')); // Should not go beyond 2
    expect(screen.getByTestId('step')).toHaveTextContent('2');
  });

  it('completes steps', async () => {
    const user = userEvent.setup();
    render(
      <FormWizardProvider>
        <TestComponent />
      </FormWizardProvider>
    );

    await user.click(screen.getByText('Complete 0'));
    expect(screen.getByTestId('completed')).toHaveTextContent('[0]');
  });

  it('handles submission state', async () => {
    const user = userEvent.setup();
    render(
      <FormWizardProvider>
        <TestComponent />
      </FormWizardProvider>
    );

    await user.click(screen.getByText('Set Submitting'));
    expect(screen.getByTestId('submitting')).toHaveTextContent('true');

    await user.click(screen.getByText('Set Submitted'));
    expect(screen.getByTestId('submitted')).toHaveTextContent('true');
    expect(screen.getByTestId('submitting')).toHaveTextContent('false');
  });

  it('resets wizard to initial state', async () => {
    const user = userEvent.setup();
    render(
      <FormWizardProvider>
        <TestComponent />
      </FormWizardProvider>
    );

    await user.click(screen.getByText('Next'));
    await user.click(screen.getByText('Complete 0'));
    await user.click(screen.getByText('Reset'));

    expect(screen.getByTestId('step')).toHaveTextContent('0');
    expect(screen.getByTestId('completed')).toHaveTextContent('[]');
  });

  it('throws error when useFormWizard is used outside provider', () => {
    const spy = jest.spyOn(console, 'error').mockImplementation();
    expect(() => render(<TestComponent />)).toThrow(
      'useFormWizard must be used within a FormWizardProvider'
    );
    spy.mockRestore();
  });
});
