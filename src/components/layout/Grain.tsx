/** Grain de film + vignette, en overlay sur tout le site. */
export function Grain() {
  return (
    <>
      <div className="vignette" aria-hidden="true" />
      <div className="grain" aria-hidden="true" />
    </>
  );
}
