import { useEffect, useRef } from 'react';

import { commands, type CommandContext } from './commands';

// A two-key sequence like "g b" waits this long for its second key
const SEQUENCE_TIMEOUT = 800;

export const isMac = navigator.userAgent.includes('Mac');

// Keys typed here are text or menu navigation, not commands; so is anything
// inside an open dialog or popover
function isTyping(target: EventTarget | null) {
  return (
    target instanceof HTMLElement &&
    target.closest(
      'input, textarea, select, [contenteditable=""], [contenteditable="true"], [role="dialog"], [role="menu"]',
    ) !== null
  );
}

type Options = {
  ctx: CommandContext;
  onPalette: () => void;
};

// Binds every shortcut of the registry to the window, plus the palette's own
export function useShortcuts({ ctx, onPalette }: Options) {
  // The listener is bound once and reads whatever the latest render holds
  const latest = useRef({ ctx, onPalette });
  useEffect(() => {
    latest.current = { ctx, onPalette };
  });

  useEffect(() => {
    let pending: string[] = [];
    let timer: number | undefined;
    const reset = () => {
      pending = [];
      window.clearTimeout(timer);
    };

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.defaultPrevented) return;
      const mod = isMac ? event.metaKey : event.ctrlKey;
      if (mod && !event.altKey && !event.shiftKey && event.key === 'k') {
        event.preventDefault();
        latest.current.onPalette();
        return;
      }
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      if (isTyping(event.target)) return;
      // Escape, arrows and the like never start a sequence; "N" is not "n"
      if (event.key.length !== 1) return;

      const typed = [...pending, event.key];
      const { ctx } = latest.current;
      const candidates = commands.filter((command) => {
        if (!command.shortcut || (command.when && !command.when(ctx))) {
          return false;
        }
        const keys = command.shortcut.split(' ');
        return typed.every((key, index) => keys[index] === key);
      });
      const exact = candidates.find(
        (command) => command.shortcut?.split(' ').length === typed.length,
      );

      if (exact) {
        event.preventDefault();
        reset();
        exact.run(ctx);
      } else if (candidates.length > 0) {
        event.preventDefault();
        pending = typed;
        window.clearTimeout(timer);
        timer = window.setTimeout(reset, SEQUENCE_TIMEOUT);
      } else {
        reset();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      reset();
    };
  }, []);
}
