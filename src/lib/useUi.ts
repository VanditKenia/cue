import { create } from 'zustand';

/** Small UI-only state: the shortcuts sheet and the toast. */
export const useUi = create<{
  shortcuts: boolean;
  toast: { id: number; text: string } | null;
  setShortcuts: (open: boolean) => void;
  showToast: (text: string) => void;
}>((set) => ({
  shortcuts: false,
  toast: null,
  setShortcuts: (shortcuts) => set({ shortcuts }),
  showToast: (text) => set({ toast: { id: Date.now(), text } }),
}));
