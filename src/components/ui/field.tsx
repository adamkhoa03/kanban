import { Label as LabelPrimitive } from 'radix-ui';
import type { ReactNode } from 'react';

import { cn } from '@/lib/utils';

type FieldProps = {
  label: string;
  // id of the control inside; an error renders as `${htmlFor}-error` for aria-describedby
  htmlFor: string;
  error?: string;
  className?: string;
  children: ReactNode;
};

// Label, control and inline error for one form row
export function Field({
  label,
  htmlFor,
  error,
  className,
  children,
}: FieldProps) {
  return (
    <div className={cn('flex flex-col gap-1.5', className)}>
      <LabelPrimitive.Root htmlFor={htmlFor} className="text-sm font-medium">
        {label}
      </LabelPrimitive.Root>
      {children}
      {error && (
        <p id={`${htmlFor}-error`} role="alert" className="text-sm text-red-11">
          {error}
        </p>
      )}
    </div>
  );
}
