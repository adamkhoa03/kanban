import { Plus, X } from 'lucide-react';
import { useState, type FormEvent, type KeyboardEvent } from 'react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Tooltip } from '@/components/ui/tooltip';

type AddListFormProps = {
  onCreate: (title: string) => void;
  // `empty` is the dashed column a board without lists shows in the middle
  variant?: 'inline' | 'empty';
};

// "Add list" opens into a title form. Enter adds the list and keeps the form
// open for the next one; Escape closes it.
export function AddListForm({
  onCreate,
  variant = 'inline',
}: AddListFormProps) {
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState('');

  const close = () => {
    setOpen(false);
    setTitle('');
  };

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const next = title.trim();
    if (!next) return;
    onCreate(next);
    setTitle('');
  };

  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key === 'Escape') close();
  };

  if (!open) {
    if (variant === 'empty') {
      return (
        <button
          type="button"
          className="focus-ring flex h-40 w-68 shrink-0 items-center justify-center gap-1.5 rounded-lg border border-dashed border-gray-7 text-base text-text-muted transition-colors duration-120 ease-out hover:bg-gray-2 hover:text-text [&_svg]:size-4"
          onClick={() => setOpen(true)}
        >
          <Plus />
          Add your first list
        </button>
      );
    }
    return (
      <Button
        variant="ghost"
        icon={<Plus />}
        className="w-68 shrink-0 justify-start"
        onClick={() => setOpen(true)}
      >
        Add list
      </Button>
    );
  }

  return (
    <form
      onSubmit={submit}
      onKeyDown={onKeyDown}
      className="flex w-68 shrink-0 flex-col gap-2 rounded-lg bg-gray-2 p-2"
    >
      <Input
        size="sm"
        autoFocus
        aria-label="List title"
        placeholder="List title"
        value={title}
        onChange={(event) => setTitle(event.target.value)}
      />
      <div className="flex items-center gap-2">
        <Button type="submit" size="sm">
          Add list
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
