import { cva } from 'class-variance-authority';

// The card surface, shared by the card itself and the forms that edit or add one
export const cardFrame = cva(
  'rounded-md border bg-gray-3 px-2.5 py-2 text-base',
  {
    variants: {
      state: {
        idle: 'transition-colors duration-120 ease-out hover:bg-gray-4 hover:shadow-sm',
        // The slot a card left behind while it is being dragged: same size, no content
        placeholder: 'border-dashed border-gray-7',
        // The copy that follows the pointer
        overlay: 'opacity-95 shadow-lg',
        // A title being typed
        editing: 'border-accent-7',
      },
    },
    defaultVariants: { state: 'idle' },
  },
);
