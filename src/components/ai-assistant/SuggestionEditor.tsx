'use client';

import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Textarea } from '@/components/ui/Textarea';
import { Button } from '@/components/ui/Button';

interface SuggestionEditorProps {
  /** The initial AI-generated suggestion text */
  suggestion: string;
  /** Called when the user accepts the (possibly edited) text */
  onAccept: (text: string) => void;
  /** Called when the user cancels editing */
  onCancel: () => void;
}

/**
 * Inline editor for modifying an AI suggestion before accepting it.
 * Shown when the user chooses "Edit" in the SuggestionModal.
 */
export function SuggestionEditor({
  suggestion,
  onAccept,
  onCancel,
}: SuggestionEditorProps) {
  const { t } = useTranslation('ai');
  const [text, setText] = useState(suggestion);

  return (
    <div className="space-y-4">
      <Textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder={t('suggestion.editPlaceholder')}
        className="min-h-[140px]"
        autoFocus
      />
      <div className="flex justify-end gap-3">
        <Button type="button" variant="ghost" size="sm" onClick={onCancel}>
          {t('suggestion.discard')}
        </Button>
        <Button
          type="button"
          variant="primary"
          size="sm"
          onClick={() => onAccept(text)}
          disabled={!text.trim()}
        >
          {t('suggestion.accept')}
        </Button>
      </div>
    </div>
  );
}
