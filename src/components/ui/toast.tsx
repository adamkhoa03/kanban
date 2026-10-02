import { CircleAlert, X } from 'lucide-react';
import { Toast as ToastPrimitive } from 'radix-ui';

import { dismissToast, useToasts, type ToastItem } from '@/lib/toast';

import { Button } from './button';
import { Tooltip } from './tooltip';

// Shows whatever lib/toast holds; mounted once in Providers
export function Toaster() {
  const toasts = useToasts();

  return (
    <ToastPrimitive.Provider swipeDirection="right">
      {toasts.map((item) => (
        <ToastCard key={item.id} toast={item} />
      ))}
      <ToastPrimitive.Viewport className="fixed right-0 bottom-0 z-50 flex w-90 max-w-full flex-col gap-2 p-4 outline-none" />
    </ToastPrimitive.Provider>
  );
}

function ToastCard({ toast }: { toast: ToastItem }) {
  const isError = toast.variant === 'error';

  return (
    <ToastPrimitive.Root
      // Errors interrupt the screen reader, the rest waits its turn
      type={isError ? 'foreground' : 'background'}
      duration={toast.duration ?? (toast.action ? 8000 : 5000)}
      open={toast.open}
      onOpenChange={(open) => {
        if (!open) dismissToast(toast.id);
      }}
      className="flex items-start gap-3 rounded-lg border bg-bg p-3 text-base shadow-lg data-[state=closed]:animate-toast-out data-[swipe=cancel]:translate-x-0 data-[swipe=cancel]:transition-transform data-[swipe=end]:animate-toast-out data-[swipe=move]:translate-x-(--radix-toast-swipe-move-x) motion-safe:data-[state=open]:animate-toast-in motion-reduce:data-[state=open]:animate-fade-in"
    >
      {isError && (
        <CircleAlert className="mt-0.5 size-4 shrink-0 text-red-11" />
      )}
      <div className="flex min-w-0 flex-1 flex-col gap-0.5 py-1">
        <ToastPrimitive.Title className="font-medium">
          {toast.title}
        </ToastPrimitive.Title>
        {toast.description && (
          <ToastPrimitive.Description className="text-text-muted">
            {toast.description}
          </ToastPrimitive.Description>
        )}
      </div>
      {toast.action && (
        <ToastPrimitive.Action altText={toast.action.label} asChild>
          <Button variant="ghost" size="sm" onClick={toast.action.onClick}>
            {toast.action.label}
          </Button>
        </ToastPrimitive.Action>
      )}
      <Tooltip content="Dismiss">
        <ToastPrimitive.Close asChild>
          <Button
            variant="ghost"
            size="icon"
            aria-label="Dismiss"
            icon={<X />}
          />
        </ToastPrimitive.Close>
      </Tooltip>
    </ToastPrimitive.Root>
  );
}
