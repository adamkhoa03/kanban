import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

type DuePickerProps = {
  value: string | null;
  onChange: (dueAt: string | null) => void;
};

// datetime-local wants local wall-clock time without a zone
function toLocalInput(iso: string) {
  const date = new Date(iso);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

// Inside the Due popover: the browser's own date and time control
export function DuePicker({ value, onChange }: DuePickerProps) {
  return (
    <div className="flex flex-col gap-2">
      <Input
        type="datetime-local"
        aria-label="Due date"
        value={value ? toLocalInput(value) : ''}
        onChange={(event) =>
          onChange(
            event.target.value
              ? new Date(event.target.value).toISOString()
              : null,
          )
        }
      />
      {value && (
        <Button
          variant="ghost"
          size="sm"
          className="self-start"
          onClick={() => onChange(null)}
        >
          Clear
        </Button>
      )}
    </div>
  );
}
