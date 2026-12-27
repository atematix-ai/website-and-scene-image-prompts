/**
 * Fixed layers over the scenes, driven by the director:
 * - the veil the camera passes through between two scenes (data-kind:
 *   flare, water, fog, dawn or dark; --t runs -1..1 across the junction,
 *   --e is how far it has moved off the screen, --v how much it covers);
 * - darkness for long jumps from in-page links;
 * - the soft light that follows the pointer inside scenes.
 */
export function Veils() {
  return (
    <>
      <div className="veil" data-kind="" aria-hidden="true">
        <div className="veil-flare">
          <span className="core" />
          <span className="streak" />
        </div>
        <div className="veil-water">
          <span className="glint" />
        </div>
        <div className="veil-fog">
          <span />
          <span />
        </div>
        <div className="veil-dark" />
      </div>
      <div className="veil-travel" aria-hidden="true" />
      <div className="pointer-light" aria-hidden="true" />
    </>
  );
}
