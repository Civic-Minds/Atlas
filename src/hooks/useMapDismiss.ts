import { useEffect, useRef } from 'react';

/**
 * A view's panel over the map closes when the user dismisses the map's selection (an empty-map click or Escape), as the
 * regular map's card does: the map bumps `dismissKey` (App's onMapDismiss) and each view closes its own card. One rule for
 * History (#1031) and Live (CIV-3816, Ryan 2026-12-02: "when i click outside this card too it doesnt lcose").
 * Only a change of the key while the view is shown closes it; opening the view never does.
 */
export function useMapDismiss(dismissKey: number | undefined, active: boolean, onDismiss: () => void): void {
  const last = useRef(dismissKey);
  const dismiss = useRef(onDismiss);
  dismiss.current = onDismiss;
  useEffect(() => {
    if (last.current === dismissKey) return;
    last.current = dismissKey;
    if (active) dismiss.current();
  }, [dismissKey, active]);
}
