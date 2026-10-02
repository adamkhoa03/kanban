import { cva } from 'class-variance-authority';

// Surface shared by Dialog and AlertDialog so the two look the same

export const dialogOverlayClassName =
  'fixed inset-0 z-50 bg-overlay data-[state=closed]:animate-fade-out data-[state=open]:animate-fade-in';

export const dialogContentVariants = cva(
  'fixed top-1/2 left-1/2 z-50 flex max-h-[calc(100dvh-32px)] w-[calc(100vw-32px)] -translate-1/2 flex-col gap-4 overflow-y-auto rounded-lg border bg-bg p-4 text-text shadow-lg outline-none motion-safe:data-[state=closed]:animate-dialog-out motion-safe:data-[state=open]:animate-dialog-in motion-reduce:data-[state=closed]:animate-fade-out motion-reduce:data-[state=open]:animate-fade-in',
  {
    variants: {
      size: {
        md: 'max-w-140',
        lg: 'max-w-190',
      },
    },
    defaultVariants: { size: 'md' },
  },
);
