import { useEffect, useRef, useState } from 'react';

/**
 * A dropdown panel's open state (CIV-4054: one copy for InfoPanel and FilterPanel): `visible` turns on the frame after the
 * panel opens, so its fade-in plays, and off as soon as it closes; while open, Escape calls `onClose` (the latest one).
 */
export function usePanelOpen(open: boolean, onClose: () => void): boolean {
  const [visible, setVisible] = useState(false);
  const closeRef = useRef(onClose);
  closeRef.current = onClose;

  useEffect(() => {
    if (open) {
      const id = requestAnimationFrame(() => setVisible(true));
      return () => cancelAnimationFrame(id);
    }
    setVisible(false);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') closeRef.current(); };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [open]);

  return visible;
}
