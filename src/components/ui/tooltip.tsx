import { Tooltip as TooltipPrimitive } from 'radix-ui';
import type { ComponentProps, ReactNode } from 'react';

export function TooltipProvider({
  delayDuration = 400,
  ...props
}: ComponentProps<typeof TooltipPrimitive.Provider>) {
  return <TooltipPrimitive.Provider delayDuration={delayDuration} {...props} />;
}

type TooltipProps = Omit<
  ComponentProps<typeof TooltipPrimitive.Root>,
  'children'
> & {
  content: ReactNode;
  // Space separated keys, e.g. "g b"
  shortcut?: string;
  side?: ComponentProps<typeof TooltipPrimitive.Content>['side'];
  children: ReactNode;
};

export function Tooltip({
  content,
  shortcut,
  side = 'top',
  children,
  ...props
}: TooltipProps) {
  return (
    <TooltipPrimitive.Root {...props}>
      <TooltipPrimitive.Trigger asChild>{children}</TooltipPrimitive.Trigger>
      <TooltipPrimitive.Portal>
        <TooltipPrimitive.Content
          side={side}
          sideOffset={4}
          className="z-50 flex origin-(--radix-tooltip-content-transform-origin) items-center gap-2 rounded-md bg-gray-12 px-2 py-1 text-sm text-gray-1 motion-safe:animate-pop-in motion-safe:data-[state=closed]:animate-pop-out motion-reduce:animate-fade-in motion-reduce:data-[state=closed]:animate-fade-out"
        >
          {content}
          {shortcut && (
            <span className="flex gap-1">
              {shortcut.split(' ').map((key, index) => (
                <kbd
                  key={`${index}-${key}`}
                  className="font-mono text-xs text-gray-8 uppercase"
                >
                  {key}
                </kbd>
              ))}
            </span>
          )}
        </TooltipPrimitive.Content>
      </TooltipPrimitive.Portal>
    </TooltipPrimitive.Root>
  );
}
