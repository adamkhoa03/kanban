import { Plus } from 'lucide-react';
import { useState, type FormEvent } from 'react';

import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { ColorPicker } from '@/components/ui/color-picker';
import { Input } from '@/components/ui/input';
import {
  swatchColorClasses,
  type LabelColor,
} from '@/components/ui/label-colors';
import { Separator } from '@/components/ui/separator';
import type { Label } from '@/features/labels';
import { cn } from '@/lib/utils';

type LabelPickerProps = {
  labels: Label[];
  selectedIds: Set<string>;
  onToggle: (label: Label, on: boolean) => void;
  onCreate: (name: string, color: LabelColor) => void;
};

// Inside the Labels popover: tick the board's labels, or make a new one
export function LabelPicker({
  labels,
  selectedIds,
  onToggle,
  onCreate,
}: LabelPickerProps) {
  const [creating, setCreating] = useState(false);
  const [name, setName] = useState('');
  const [color, setColor] = useState<LabelColor>('blue');

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const next = name.trim();
    if (!next) return;
    onCreate(next, color);
    setName('');
    setCreating(false);
  };

  return (
    <div className="flex flex-col gap-1">
      {labels.length === 0 && (
        <p className="px-1 py-1 text-base text-text-muted">No labels yet</p>
      )}
      {labels.map((label) => (
        <label
          key={label.id}
          className="flex cursor-pointer items-center gap-2 rounded-md px-1 py-1 text-base hover:bg-gray-3"
        >
          <Checkbox
            checked={selectedIds.has(label.id)}
            onCheckedChange={(checked) => onToggle(label, checked === true)}
          />
          <span
            className={cn(
              'size-2.5 shrink-0 rounded-full',
              swatchColorClasses[label.color],
            )}
          />
          <span className="truncate">{label.name}</span>
        </label>
      ))}
      <Separator className="my-1" />
      {creating ? (
        <form onSubmit={submit} className="flex flex-col gap-2 p-1">
          <Input
            size="sm"
            autoFocus
            aria-label="Label name"
            placeholder="Label name"
            value={name}
            onChange={(event) => setName(event.target.value)}
          />
          <ColorPicker
            value={color}
            onChange={(next) => setColor(next ?? 'blue')}
          />
          <div className="flex gap-2">
            <Button type="submit" size="sm">
              Create
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setCreating(false)}
            >
              Cancel
            </Button>
          </div>
        </form>
      ) : (
        <Button
          variant="ghost"
          size="sm"
          icon={<Plus />}
          className="self-start"
          onClick={() => setCreating(true)}
        >
          New label
        </Button>
      )}
    </div>
  );
}
