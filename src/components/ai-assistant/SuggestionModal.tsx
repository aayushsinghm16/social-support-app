'use client';

import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { SuggestionEditor } from './SuggestionEditor';

interface SuggestionModalProps {
  /** Whether the modal is visible */
  isOpen: boolean;
  /** The primary AI-generated suggestion text (backward compat) */
  suggestion: string;
  /** All AI-generated suggestions (typically 3) */
  suggestions?: string[];
  /** Called when user accepts a suggestion (original or edited) */
  onAccept: (text: string) => void;
  /** Called when user discards all suggestions */
  onDiscard: () => void;
}

/**
 * Modal presenting AI suggestions with selection, editing, and discard actions.
 * When multiple suggestions are available, shows them as numbered cards.
 * User can select one, then optionally edit it before accepting.
 */
export function SuggestionModal({
  isOpen,
  suggestion,
  suggestions = [],
  onAccept,
  onDiscard,
}: SuggestionModalProps) {
  const { t } = useTranslation('ai');
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [isEditing, setIsEditing] = useState(false);

  // Use suggestions array if available, otherwise fall back to single suggestion
  const allSuggestions = suggestions.length > 0 ? suggestions : [suggestion];

  // The text that's currently selected (for editing / accepting)
  const selectedText =
    selectedIndex !== null ? allSuggestions[selectedIndex] : suggestion;

  /** Reset state when modal closes */
  const handleClose = () => {
    setIsEditing(false);
    setSelectedIndex(null);
    onDiscard();
  };

  /** Accept the selected suggestion */
  const handleAccept = () => {
    setIsEditing(false);
    setSelectedIndex(null);
    onAccept(selectedText);
  };

  /** Edit and then accept */
  const handleEditAccept = (text: string) => {
    setIsEditing(false);
    setSelectedIndex(null);
    onAccept(text);
  };

  /** Select a suggestion card */
  const handleSelect = (index: number) => {
    setSelectedIndex(index);
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title={t('suggestion.title')}
    >
      {isEditing ? (
        <SuggestionEditor
          suggestion={selectedText}
          onAccept={handleEditAccept}
          onCancel={handleClose}
        />
      ) : (
        <div className="space-y-4">
          {/* Suggestion cards */}
          {allSuggestions.length > 1 ? (
            <>
              <p className="text-sm text-muted-foreground">
                {t('suggestion.pickOne')}
              </p>
              <div className="space-y-3 max-h-80 overflow-y-auto">
                {allSuggestions.map((text, index) => (
                  <button
                    key={index}
                    type="button"
                    onClick={() => handleSelect(index)}
                    className={`w-full text-start rounded-lg border p-4 transition-all cursor-pointer ${
                      selectedIndex === index
                        ? 'border-primary bg-primary/5 ring-1 ring-primary'
                        : 'border-border bg-muted/50 hover:border-primary/50 hover:bg-muted/70'
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      {/* Number badge */}
                      <span
                        className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                          selectedIndex === index
                            ? 'bg-primary text-primary-foreground'
                            : 'bg-muted-foreground/20 text-muted-foreground'
                        }`}
                      >
                        {index + 1}
                      </span>
                      <p className="text-sm text-foreground leading-relaxed whitespace-pre-wrap">
                        {text}
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            </>
          ) : (
            /* Single suggestion (fallback) */
            <div className="rounded-lg border bg-muted/50 p-4">
              <p className="text-sm text-foreground leading-relaxed whitespace-pre-wrap">
                {suggestion}
              </p>
            </div>
          )}

          {/* Action buttons */}
          <div className="flex justify-end gap-3">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={handleClose}
            >
              {t('suggestion.discard')}
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => {
                if (selectedIndex === null && allSuggestions.length > 1) {
                  setSelectedIndex(0);
                }
                setIsEditing(true);
              }}
              disabled={allSuggestions.length > 1 && selectedIndex === null}
            >
              {t('suggestion.edit')}
            </Button>
            <Button
              type="button"
              variant="primary"
              size="sm"
              onClick={handleAccept}
              disabled={allSuggestions.length > 1 && selectedIndex === null}
            >
              {t('suggestion.accept')}
            </Button>
          </div>
        </div>
      )}
    </Modal>
  );
}
