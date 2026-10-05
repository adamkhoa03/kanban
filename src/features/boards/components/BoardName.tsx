import { useEffect, useRef } from 'react';

import { Input } from '@/components/ui/input';
import type { InlineEdit } from '@/hooks/useInlineEdit';

type BoardNameProps = {
  name: string;
  // Owned by the page so the board menu can start a rename as well
  edit: InlineEdit;
};

// Board name in the header that turns into an input on click
export function BoardName({ name, edit }: BoardNameProps) {
  const buttonRef = useRef<HTMLButtonElement>(null);
  const wasEditing = useRef(edit.editing);

  // Hand focus back to the name when editing ends, however it ended
  useEffect(() => {
    if (wasEditing.current && !edit.editing) buttonRef.current?.focus();
    wasEditing.current = edit.editing;
  }, [edit.editing]);

  if (edit.editing) {
    return (
      <Input
        size="sm"
        aria-label="Board name"
        className="w-64"
        {...edit.inputProps}
      />
    );
  }

  return (
    <h1 className="min-w-0 text-base font-medium">
      <button
        ref={buttonRef}
        type="button"
        className="focus-ring block max-w-80 truncate rounded-sm text-left"
        onClick={edit.start}
      >
        {name}
      </button>
    </h1>
  );
}
