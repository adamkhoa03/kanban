import { zodResolver } from '@hookform/resolvers/zod';
import { Controller, useForm } from 'react-hook-form';

import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { ColorPicker } from '@/components/ui/color-picker';
import { Field } from '@/components/ui/field';
import { Input } from '@/components/ui/input';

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
    control,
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
      <div className="flex flex-col gap-1.5">
        <span className="text-sm font-medium">Color</span>
        <Controller
          name="bg"
          control={control}
          render={({ field }) => (
            <ColorPicker
              allowNone
              value={field.value || null}
              onChange={(color) => field.onChange(color ?? '')}
            />
          )}
        />
      </div>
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
