import { zodResolver } from '@hookform/resolvers/zod';
import type { ComponentProps } from 'react';
import { useForm } from 'react-hook-form';

import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Field } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { LABEL_COLORS, swatchColorClasses } from '@/components/ui/label-colors';
import { cn } from '@/lib/utils';

import { boardSchema, type BoardFormInput } from '../schemas/board.schema';

type CreateBoardDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onCreate: (input: BoardFormInput) => void;
  // While the board is on its way to the server
  pending?: boolean;
};

export function CreateBoardDialog({
  open,
  onOpenChange,
  onCreate,
  pending = false,
}: CreateBoardDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        {/* Mounted fresh on every open, so the form always starts empty */}
        <CreateBoardForm onCreate={onCreate} pending={pending} />
      </DialogContent>
    </Dialog>
  );
}

type CreateBoardFormProps = Pick<CreateBoardDialogProps, 'onCreate'> & {
  pending: boolean;
};

function CreateBoardForm({ onCreate, pending }: CreateBoardFormProps) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<BoardFormInput>({
    resolver: zodResolver(boardSchema),
    defaultValues: { name: '', bg: '' },
  });

  return (
    <form
      onSubmit={handleSubmit(onCreate)}
      noValidate
      className="flex flex-col gap-4"
    >
      <DialogHeader>
        <DialogTitle>Create board</DialogTitle>
      </DialogHeader>
      <Field label="Name" htmlFor="board-name" error={errors.name?.message}>
        <Input
          id="board-name"
          autoFocus
          autoComplete="off"
          invalid={!!errors.name}
          aria-describedby={errors.name ? 'board-name-error' : undefined}
          {...register('name')}
        />
      </Field>
      <fieldset className="flex flex-col gap-1.5">
        <legend className="text-sm font-medium">Color</legend>
        <div className="flex flex-wrap gap-2">
          <Swatch
            value=""
            label="No color"
            className="border bg-gray-3"
            {...register('bg')}
          />
          {LABEL_COLORS.map((color) => (
            <Swatch
              key={color}
              value={color}
              label={color}
              className={swatchColorClasses[color]}
              {...register('bg')}
            />
          ))}
        </div>
      </fieldset>
      <DialogFooter>
        <DialogClose asChild>
          <Button type="button" variant="secondary">
            Cancel
          </Button>
        </DialogClose>
        <Button type="submit" loading={pending}>
          Create
        </Button>
      </DialogFooter>
    </form>
  );
}

type SwatchProps = ComponentProps<'input'> & { label: string };

// A radio drawn as a color square; the ring marks the picked one
function Swatch({ label, className, ...props }: SwatchProps) {
  return (
    <label className="flex cursor-pointer">
      <input
        type="radio"
        className="peer sr-only"
        aria-label={label}
        {...props}
      />
      <span
        className={cn(
          'size-7 rounded-md outline-focus outline-offset-2 peer-checked:ring-2 peer-checked:ring-accent-8 peer-checked:ring-offset-2 peer-checked:ring-offset-bg peer-focus-visible:outline-2',
          className,
        )}
      />
    </label>
  );
}
