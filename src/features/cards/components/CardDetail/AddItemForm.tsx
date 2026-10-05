import { Plus, X } from 'lucide-react';
import { useState, type FormEvent, type KeyboardEvent } from 'react';

import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Tooltip } from '@/components/ui/tooltip';

type AddItemFormProps = {
  onAdd: (text: string) => void;
};

// "Add item" opens into a line; Enter adds it and stays open for the next
export function AddItemForm({ onAdd }: AddItemFormProps) {
  const [open, setOpen] = useState(false);
  const [text, setText] = useState('');

  const close = () => {
    setOpen(false);
    setText('');
  };

  const submit = (event?: FormEvent) => {
    event?.preventDefault();
    const next = text.trim();
    if (!next) return;
    onAdd(next);
    setText('');
  };

  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key === 'Escape') close();
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      submit();
    }
  };

  if (!open) {
    return (
      <Button
        variant="ghost"
        size="sm"
        icon={<Plus />}
        className="self-start"
        onClick={() => setOpen(true)}
      >
        Add item
      </Button>
    );
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-2 pl-1">
      <div className="rounded-md border border-accent-7 bg-gray-3 px-2.5 py-2">
        <Textarea
          variant="plain"
          autoFocus
          aria-label="Item text"
          placeholder="Add an item"
          value={text}
          onChange={(event) => setText(event.target.value)}
          onKeyDown={onKeyDown}
        />
      </div>
      <div className="flex items-center gap-2">
        <Button type="submit" size="sm">
          Add
        </Button>
        <Tooltip content="Close" shortcut="esc">
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label="Close"
            icon={<X />}
            onClick={close}
          />
        </Tooltip>
      </div>
    </form>
  );
}
