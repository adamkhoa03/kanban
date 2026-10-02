import { useRef } from 'react';

// Defers what a menu item does until the menu has closed, so the menu does not
// pull focus back to its trigger from whatever the item opened (an input, a dialog)
export function useMenuFollowUp() {
  const pending = useRef<(() => void) | null>(null);

  return {
    // Wraps an item's onSelect
    defer: (action: () => void) => () => {
      pending.current = action;
    },
    // Goes on DropdownMenuContent
    onCloseAutoFocus: (event: Event) => {
      if (!pending.current) return;
      event.preventDefault();
      const run = pending.current;
      pending.current = null;
      run();
    },
  };
}
