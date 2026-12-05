import { useCallback, useRef, useState } from 'react';

export type ModeNote = 'Live' | 'History';

/**
 * The top bar's two drop-down panels, the search results and the "Live/History isn't available here" note, as one open state
 * (CIV-4186, #2189: "if I am typing in the searchbar then click live the two panels for search results and this overlap too").
 * Opening either one closes the other at once. The search box's blur closes its results only after a short delay, so a click
 * on a result still lands (searchBlurTimer); opening the note cancels that delay instead of waiting it out.
 */
export function useTopBarPanels() {
  const [searchFocused, setSearchFocusedState] = useState(false);
  const [modeNote, setModeNote] = useState<ModeNote | null>(null);
  const searchBlurTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  const setSearchFocused = useCallback((focused: boolean) => {
    if (focused) setModeNote(null);
    setSearchFocusedState(focused);
  }, []);

  const noteFor = useCallback((mode: ModeNote) => {
    clearTimeout(searchBlurTimer.current);
    setSearchFocusedState(false);
    setModeNote(open => (open === mode ? null : mode));
  }, []);

  const closeModeNote = useCallback(() => setModeNote(null), []);

  return { searchFocused, setSearchFocused, searchBlurTimer, modeNote, noteFor, closeModeNote };
}
