import { RadioGroup as RadioGroupPrimitive } from 'radix-ui';

import { cn } from '@/lib/utils';

import {
  LABEL_COLORS,
  swatchColorClasses,
  type LabelColor,
} from './label-colors';

const NONE = 'none';

type ColorPickerProps = {
  value: LabelColor | null;
  onChange: (value: LabelColor | null) => void;
  // Offers a "No color" swatch as well
  allowNone?: boolean;
  'aria-label'?: string;
  className?: string;
};

const swatch =
  'focus-ring size-7 shrink-0 rounded-md data-[state=checked]:ring-2 data-[state=checked]:ring-accent-8 data-[state=checked]:ring-offset-2 data-[state=checked]:ring-offset-bg';

// The eight label colors as a row of squares; arrow keys move between them
export function ColorPicker({
  value,
  onChange,
  allowNone = false,
  'aria-label': ariaLabel = 'Color',
  className,
}: ColorPickerProps) {
  return (
    <RadioGroupPrimitive.Root
      aria-label={ariaLabel}
      value={value ?? NONE}
      onValueChange={(next) =>
        onChange(next === NONE ? null : (next as LabelColor))
      }
      className={cn('flex flex-wrap gap-2', className)}
    >
      {allowNone && (
        <RadioGroupPrimitive.Item
          value={NONE}
          aria-label="No color"
          className={cn(swatch, 'border bg-gray-3')}
        />
      )}
      {LABEL_COLORS.map((color) => (
        <RadioGroupPrimitive.Item
          key={color}
          value={color}
          aria-label={color}
          className={cn(swatch, swatchColorClasses[color])}
        />
      ))}
    </RadioGroupPrimitive.Root>
  );
}
