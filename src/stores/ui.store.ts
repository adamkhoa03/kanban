import { create } from 'zustand';

// Passing UI state that more than one part of the tree reads: the header
// toggles the filter bar the board shows, a shortcut opens a form inside a
// column, the palette is summoned from anywhere. Nothing from the server
// lives here (ARCHITECTURE section 5).
type UiState = {
  filterBarOpen: boolean;
  toggleFilterBar: () => void;
  // Counts up on every "/" so the search box focuses even when the bar is
  // already open; the box resets it once it has focused
  searchFocusRequest: number;
  focusSearch: () => void;
  settleSearchFocus: () => void;
  // The one list whose "Add card" form is open; null when none is
  addCardListId: string | null;
  setAddCardListId: (listId: string | null) => void;
  paletteOpen: boolean;
  setPaletteOpen: (open: boolean) => void;
  togglePalette: () => void;
};

export const useUiStore = create<UiState>()((set) => ({
  filterBarOpen: false,
  toggleFilterBar: () =>
    set((state) => ({ filterBarOpen: !state.filterBarOpen })),
  searchFocusRequest: 0,
  focusSearch: () =>
    set((state) => ({
      filterBarOpen: true,
      searchFocusRequest: state.searchFocusRequest + 1,
    })),
  settleSearchFocus: () => set({ searchFocusRequest: 0 }),
  addCardListId: null,
  setAddCardListId: (listId) => set({ addCardListId: listId }),
  paletteOpen: false,
  setPaletteOpen: (open) => set({ paletteOpen: open }),
  togglePalette: () => set((state) => ({ paletteOpen: !state.paletteOpen })),
}));
