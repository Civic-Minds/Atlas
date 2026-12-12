import { useEffect, useState } from 'react';
import ThemedPicture from './ui/ThemedPicture';
import { runAfterLoad } from '../lib/afterLoad';

/**
 * CIV-5109 (Ryan: "like the vid we took for linkedin looks so good we could do smth lik that idk"): a short silent loop of the
 * real map in the hero. It never slows the page: the poster (the clip's first frame) is the picture until the page has
 * loaded and the browser is free, then the current theme's small video takes its place. With reduced motion it stays a still.
 * `base` is the path without its ending: `${base}-light.webp` (poster), `${base}-dark.mp4` (scripts/about-clip; H.264 plays everywhere, and its VP9 webm came out 4x larger).
 */
export default function HeroClip({ base, className }: { base: string; className: string }) {
  const [theme, setTheme] = useState<'light' | 'dark' | null>(null);
  useEffect(() => {
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    let live = true;
    runAfterLoad(() => { if (live) setTheme(document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light'); });
    return () => { live = false; };
  }, []);
  if (!theme) return <ThemedPicture base={base} ext="webp" className={className} />;
  return (
    <video key={theme} className={className} poster={`${base}-${theme}.webp`} autoPlay muted loop playsInline preload="auto" aria-hidden="true">
      <source src={`${base}-${theme}.mp4`} type="video/mp4" />
    </video>
  );
}
