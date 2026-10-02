import { AlertDialog as AlertDialogPrimitive } from 'radix-ui';
import type { ComponentProps } from 'react';

import { cn } from '@/lib/utils';

import { Button } from './button';
import {
  dialogContentVariants,
  dialogOverlayClassName,
} from './dialog-surface';

export const AlertDialog = AlertDialogPrimitive.Root;
export const AlertDialogTrigger = AlertDialogPrimitive.Trigger;
export {
  DialogFooter as AlertDialogFooter,
  DialogHeader as AlertDialogHeader,
} from './dialog';

// Same surface as Dialog, but it only closes through one of its buttons and
// Radix starts with focus on Cancel, so Enter cannot confirm by accident
export function AlertDialogContent({
  className,
  ...props
}: ComponentProps<typeof AlertDialogPrimitive.Content>) {
  return (
    <AlertDialogPrimitive.Portal>
      <AlertDialogPrimitive.Overlay className={dialogOverlayClassName} />
      <AlertDialogPrimitive.Content
        className={cn(dialogContentVariants({ size: 'md' }), className)}
        {...props}
      />
    </AlertDialogPrimitive.Portal>
  );
}

export function AlertDialogTitle({
  className,
  ...props
}: ComponentProps<typeof AlertDialogPrimitive.Title>) {
  return (
    <AlertDialogPrimitive.Title
      className={cn('text-lg font-medium', className)}
      {...props}
    />
  );
}

export function AlertDialogDescription({
  className,
  ...props
}: ComponentProps<typeof AlertDialogPrimitive.Description>) {
  return (
    <AlertDialogPrimitive.Description
      className={cn('text-md text-text-muted', className)}
      {...props}
    />
  );
}

type ActionProps = ComponentProps<typeof Button>;

export function AlertDialogCancel({
  variant = 'secondary',
  ...props
}: ActionProps) {
  return (
    <AlertDialogPrimitive.Cancel asChild>
      <Button variant={variant} {...props} />
    </AlertDialogPrimitive.Cancel>
  );
}

export function AlertDialogAction({
  variant = 'primary',
  ...props
}: ActionProps) {
  return (
    <AlertDialogPrimitive.Action asChild>
      <Button variant={variant} {...props} />
    </AlertDialogPrimitive.Action>
  );
}
