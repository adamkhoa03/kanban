import { useCallback, useState } from 'react';

type Options<T> = {
  // Given, the parent owns the value; left out, the hook keeps it
  value?: T;
  defaultValue: T;
  onChange?: (next: T) => void;
};

// One state that works both ways: on its own in a story, or driven by a
// parent (ARCHITECTURE section 6)
export function useControllableState<T>({
  value,
  defaultValue,
  onChange,
}: Options<T>) {
  const [internal, setInternal] = useState(defaultValue);
  const isControlled = value !== undefined;
  const current = isControlled ? value : internal;

  const set = useCallback(
    (next: T) => {
      if (!isControlled) setInternal(next);
      onChange?.(next);
    },
    [isControlled, onChange],
  );

  return [current, set] as const;
}
