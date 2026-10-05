import { Plus, X } from 'lucide-react';
import { useState, type FormEvent, type KeyboardEvent } from 'react';

import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Tooltip } from '@/components/ui/tooltip';
import { useControllableState } from '@/hooks/useControllableState';

import { cardFrame } from './card-frame';

type AddCardFormProps = {
  onCreate: (title: string) => void;
  // Given, the board decides which column's form is open (the "n" shortcut
  // opens one); left out, the form looks after itself
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
};

// The "Add card" button at the foot of a column opens into a card-shaped
// textarea. Enter adds the card and keeps the form open for the next one;
// Escape closes it.
export function AddCardForm({
  onCreate,
  open: openProp,
  onOpenChange,
}: AddCardFormProps) {
  const [open, setOpen] = useControllableState({
    value: openProp,
    defaultValue: false,
    onChange: onOpenChange,
  });
  const [title, setTitle] = useState('');

  const close = () => {
    setOpen(false);
    setTitle('');
  };

  const submit = (event?: FormEvent) => {
    event?.preventDefault();
    const next = title.trim();
    if (!next) return;
    onCreate(next);
    setTitle('');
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
        className="mt-2 justify-start"
        onClick={() => setOpen(true)}
      >
        Add card
      </Button>
    );
  }

  return (
    <form onSubmit={submit} className="mt-2 flex flex-col gap-2">
      <div className={cardFrame({ state: 'editing' })}>
        <Textarea
          variant="plain"
          autoFocus
          aria-label="Card title"
          placeholder="Card title"
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          onKeyDown={onKeyDown}
        />
      </div>
      <div className="flex items-center gap-2">
        <Button type="submit" size="sm">
          Add card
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
