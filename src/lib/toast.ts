import { useSyncExternalStore } from 'react';

export type ToastVariant = 'default' | 'error';

export type ToastOptions = {
  title: string;
  description?: string;
  variant?: ToastVariant;
  // One follow-up, e.g. Undo after an archive
  action?: { label: string; onClick: () => void };
  // Milliseconds on screen; toasts with an action stay longer by default
  duration?: number;
};

export type ToastItem = ToastOptions & {
  id: number;
  variant: ToastVariant;
  // false while the exit animation plays, then the toast is removed
  open: boolean;
};

// Module-level store: toast() is called from mutation callbacks that have no
// component to render from, and the Toaster subscribes to show the list
let toasts: ToastItem[] = [];
let nextId = 1;
const listeners = new Set<() => void>();

const EXIT_DURATION = 120;

function emit() {
  for (const listener of listeners) listener();
}

export function toast(options: ToastOptions) {
  const id = nextId++;
  toasts = [...toasts, { variant: 'default', ...options, id, open: true }];
  emit();
  return id;
}

export function dismissToast(id: number) {
  const item = toasts.find((candidate) => candidate.id === id);
  if (!item?.open) return;
  toasts = toasts.map((candidate) =>
    candidate.id === id ? { ...candidate, open: false } : candidate,
  );
  emit();
  setTimeout(() => {
    toasts = toasts.filter((candidate) => candidate.id !== id);
    emit();
  }, EXIT_DURATION);
}

export function clearToasts() {
  toasts = [];
  emit();
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

const getSnapshot = () => toasts;

export function useToasts() {
  return useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
}
