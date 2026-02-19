import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { SuggestionEditor } from './SuggestionEditor';

describe('SuggestionEditor', () => {
  const defaultProps = {
    suggestion: 'Initial AI text',
    onAccept: jest.fn(),
    onCancel: jest.fn(),
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders with the suggestion text in the textarea', () => {
    render(<SuggestionEditor {...defaultProps} />);
    const textarea = screen.getByRole('textbox');
    expect(textarea).toHaveValue('Initial AI text');
  });

  it('allows editing the suggestion text', async () => {
    const user = userEvent.setup();
    render(<SuggestionEditor {...defaultProps} />);
    const textarea = screen.getByRole('textbox');

    await user.clear(textarea);
    await user.type(textarea, 'My edited text');
    expect(textarea).toHaveValue('My edited text');
  });

  it('calls onAccept with edited text when Accept is clicked', async () => {
    const user = userEvent.setup();
    const onAccept = jest.fn();
    render(<SuggestionEditor {...defaultProps} onAccept={onAccept} />);
    const textarea = screen.getByRole('textbox');

    await user.clear(textarea);
    await user.type(textarea, 'Edited suggestion');

    await user.click(screen.getByText('suggestion.accept'));
    expect(onAccept).toHaveBeenCalledWith('Edited suggestion');
  });

  it('calls onAccept with original text when Accept is clicked without editing', async () => {
    const user = userEvent.setup();
    const onAccept = jest.fn();
    render(<SuggestionEditor {...defaultProps} onAccept={onAccept} />);

    await user.click(screen.getByText('suggestion.accept'));
    expect(onAccept).toHaveBeenCalledWith('Initial AI text');
  });

  it('calls onCancel when Discard is clicked', async () => {
    const user = userEvent.setup();
    const onCancel = jest.fn();
    render(<SuggestionEditor {...defaultProps} onCancel={onCancel} />);

    await user.click(screen.getByText('suggestion.discard'));
    expect(onCancel).toHaveBeenCalledTimes(1);
  });

  it('disables Accept button when text is empty', async () => {
    const user = userEvent.setup();
    render(<SuggestionEditor {...defaultProps} />);
    const textarea = screen.getByRole('textbox');

    await user.clear(textarea);
    expect(screen.getByText('suggestion.accept').closest('button')).toBeDisabled();
  });

  it('disables Accept button when text is only whitespace', async () => {
    const user = userEvent.setup();
    render(<SuggestionEditor {...defaultProps} suggestion="" />);
    const textarea = screen.getByRole('textbox');

    await user.type(textarea, '   ');
    expect(screen.getByText('suggestion.accept').closest('button')).toBeDisabled();
  });
});
