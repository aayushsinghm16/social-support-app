import { render, screen } from '@testing-library/react';
import { ErrorMessage } from './ErrorMessage';

describe('ErrorMessage', () => {
  it('renders error message text', () => {
    render(<ErrorMessage message="This is required" />);
    expect(screen.getByRole('alert')).toHaveTextContent('This is required');
  });

  it('renders nothing when message is empty', () => {
    const { container } = render(<ErrorMessage message="" />);
    expect(container).toBeEmptyDOMElement();
  });

  it('has the correct id for aria-describedby linking', () => {
    render(<ErrorMessage message="Error" id="name-error" />);
    expect(screen.getByRole('alert')).toHaveAttribute('id', 'name-error');
  });

  it('has role="alert" for screen readers', () => {
    render(<ErrorMessage message="Error" />);
    expect(screen.getByRole('alert')).toBeInTheDocument();
  });
});
