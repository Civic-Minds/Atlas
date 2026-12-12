/**
 * A picture with a light and a dark version; CSS shows the current theme's (index.css, .theme-light-only). Decorative:
 * the text beside it says what it shows. One component for About and the For Transit Planners page (CIV-1754).
 */
/** `lazy`: each image loads only once it nears the screen, so the hidden theme's never loads (CIV-5116's card pictures). */
export default function ThemedPicture({ base, ext, className, lazy = false }: { base: string; ext: string; className: string; lazy?: boolean }) {
  const loading = lazy ? 'lazy' : undefined;
  return (
    <>
      <img src={`${base}-light.${ext}`} alt="" loading={loading} className={`theme-light-only ${className}`} />
      <img src={`${base}-dark.${ext}`} alt="" loading={loading} className={`theme-dark-only ${className}`} />
    </>
  );
}
