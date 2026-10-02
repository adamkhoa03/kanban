import {
  useRef,
  useState,
  type ChangeEvent,
  type FocusEvent,
  type KeyboardEvent,
} from 'react';

type Options = {
  value: string;
  onCommit: (next: string) => void;
};

// Click-to-edit for one value: the draft lives here, Enter and blur commit,
// Escape restores. Whitespace-only input is dropped and an unchanged value
// does not call back.
export function useInlineEdit({ value, onCommit }: Options) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(value);
  // Escape unmounts the input, which can still blur afterwards; the ref keeps
  // that late blur from committing the abandoned draft
  const editingRef = useRef(false);

  const start = () => {
    setDraft(value);
    editingRef.current = true;
    setEditing(true);
  };

  const cancel = () => {
    editingRef.current = false;
    setEditing(false);
  };

  const commit = () => {
    if (!editingRef.current) return;
    cancel();
    const next = draft.trim();
    if (next && next !== value) onCommit(next);
  };

  return {
    editing,
    start,
    cancel,
    commit,
    inputProps: {
      value: draft,
      autoFocus: true,
      onFocus: (event: FocusEvent<HTMLInputElement | HTMLTextAreaElement>) =>
        event.currentTarget.select(),
      onChange: (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
        setDraft(event.target.value),
      onBlur: commit,
      onKeyDown: (event: KeyboardEvent) => {
        if (event.key === 'Enter') {
          event.preventDefault();
          commit();
        } else if (event.key === 'Escape') {
          event.preventDefault();
          cancel();
        }
      },
    },
  };
}

export type InlineEdit = ReturnType<typeof useInlineEdit>;
