import { useEffect, useRef } from 'react';

import { Input } from '@/components/ui/input';
import type { InlineEdit } from '@/hooks/useInlineEdit';

type ListTitleProps = {
  title: string;
  // Owned by the parent so its menu can start a rename as well
  edit: InlineEdit;
};

// Column name that turns into an input on click
export function ListTitle({ title, edit }: ListTitleProps) {
  const buttonRef = useRef<HTMLButtonElement>(null);
  const wasEditing = useRef(edit.editing);

  // Hand focus back to the title when editing ends, however it ended
  useEffect(() => {
    if (wasEditing.current && !edit.editing) buttonRef.current?.focus();
    wasEditing.current = edit.editing;
  }, [edit.editing]);

  if (edit.editing) {
    return (
      <Input
        size="sm"
        aria-label="List title"
        className="min-w-0 flex-1"
        // The header around it drags the column; selecting text here must not
        onPointerDown={(event) => event.stopPropagation()}
        {...edit.inputProps}
      />
    );
  }

  return (
    <h2 className="min-w-0 flex-1 text-base font-medium">
      <button
        ref={buttonRef}
        type="button"
        className="focus-ring block w-full truncate rounded-sm text-left"
        onClick={edit.start}
      >
        {title}
      </button>
    </h2>
  );
}
