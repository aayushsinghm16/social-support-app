import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { SuggestionModal } from './SuggestionModal';

// Mock HTMLDialogElement methods (not implemented in jsdom)
beforeAll(() => {
  HTMLDialogElement.prototype.showModal = jest.fn();
  HTMLDialogElement.prototype.close = jest.fn();
});

describe('SuggestionModal', () => {
  const defaultProps = {
    isOpen: true,
    suggestion: 'AI generated suggestion text',
    onAccept: jest.fn(),
    onDiscard: jest.fn(),
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders suggestion text in preview mode', () => {
    render(<SuggestionModal {...defaultProps} />);
    expect(screen.getByText('AI generated suggestion text')).toBeInTheDocument();
  });

  it('renders the modal title', () => {
    render(<SuggestionModal {...defaultProps} />);
    expect(screen.getByText('suggestion.title')).toBeInTheDocument();
  });

  it('renders Accept, Edit, and Discard buttons', () => {
    render(<SuggestionModal {...defaultProps} />);
    expect(screen.getByText('suggestion.accept')).toBeInTheDocument();
    expect(screen.getByText('suggestion.edit')).toBeInTheDocument();
    expect(screen.getByText('suggestion.discard')).toBeInTheDocument();
  });

  it('calls onAccept with suggestion text when Accept is clicked', async () => {
    const user = userEvent.setup();
    const onAccept = jest.fn();
    render(<SuggestionModal {...defaultProps} onAccept={onAccept} />);

    await user.click(screen.getByText('suggestion.accept'));
    expect(onAccept).toHaveBeenCalledWith('AI generated suggestion text');
  });

  it('calls onDiscard when Discard is clicked', async () => {
    const user = userEvent.setup();
    const onDiscard = jest.fn();
    render(<SuggestionModal {...defaultProps} onDiscard={onDiscard} />);

    await user.click(screen.getByText('suggestion.discard'));
    expect(onDiscard).toHaveBeenCalledTimes(1);
  });

  it('switches to editor view when Edit is clicked', async () => {
    const user = userEvent.setup();
    render(<SuggestionModal {...defaultProps} />);

    await user.click(screen.getByText('suggestion.edit'));

    // Should now show the textarea editor with the suggestion text
    const textarea = screen.getByDisplayValue('AI generated suggestion text');
    expect(textarea).toBeInTheDocument();
    expect(textarea.tagName.toLowerCase()).toBe('textarea');
  });

  it('calls onAccept with edited text from editor', async () => {
    const user = userEvent.setup();
    const onAccept = jest.fn();
    render(<SuggestionModal {...defaultProps} onAccept={onAccept} />);

    // Switch to edit mode
    await user.click(screen.getByText('suggestion.edit'));

    // Find the textarea by its current value
    const textarea = screen.getByDisplayValue('AI generated suggestion text');
    await user.clear(textarea);
    await user.type(textarea, 'Edited text');

    // Accept the edit
    await user.click(screen.getByText('suggestion.accept'));
    expect(onAccept).toHaveBeenCalledWith('Edited text');
  });

  it('does not render when isOpen is false', () => {
    render(<SuggestionModal {...defaultProps} isOpen={false} />);
    expect(screen.queryByText('AI generated suggestion text')).not.toBeInTheDocument();
  });

  it('calls onDiscard when Close button (X) is clicked', async () => {
    const user = userEvent.setup();
    const onDiscard = jest.fn();
    render(<SuggestionModal {...defaultProps} onDiscard={onDiscard} />);

    const closeBtn = screen.getByLabelText('Close');
    await user.click(closeBtn);
    expect(onDiscard).toHaveBeenCalledTimes(1);
  });

  describe('multiple suggestions', () => {
    const multiProps = {
      ...defaultProps,
      suggestions: ['First option', 'Second option', 'Third option'],
    };

    it('renders all 3 suggestion cards', () => {
      render(<SuggestionModal {...multiProps} />);
      expect(screen.getByText('First option')).toBeInTheDocument();
      expect(screen.getByText('Second option')).toBeInTheDocument();
      expect(screen.getByText('Third option')).toBeInTheDocument();
    });

    it('shows pick-one instruction text', () => {
      render(<SuggestionModal {...multiProps} />);
      expect(screen.getByText('suggestion.pickOne')).toBeInTheDocument();
    });

    it('disables Accept and Edit until a suggestion is selected', () => {
      render(<SuggestionModal {...multiProps} />);
      expect(screen.getByText('suggestion.accept')).toBeDisabled();
      expect(screen.getByText('suggestion.edit')).toBeDisabled();
    });

    it('enables Accept after selecting a suggestion', async () => {
      const user = userEvent.setup();
      render(<SuggestionModal {...multiProps} />);

      await user.click(screen.getByText('Second option'));
      expect(screen.getByText('suggestion.accept')).not.toBeDisabled();
    });

    it('calls onAccept with selected suggestion text', async () => {
      const user = userEvent.setup();
      const onAccept = jest.fn();
      render(<SuggestionModal {...multiProps} onAccept={onAccept} />);

      await user.click(screen.getByText('Second option'));
      await user.click(screen.getByText('suggestion.accept'));
      expect(onAccept).toHaveBeenCalledWith('Second option');
    });
  });
});
