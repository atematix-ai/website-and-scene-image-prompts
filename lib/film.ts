/**
 * Constants shared by the server layout and the client director.
 *
 * The film (pinned scenes, camera moves) runs only for people who have not
 * asked for less motion, on screens tall enough to hold a scene.
 */
export const FILM = "(prefers-reduced-motion: no-preference) and (min-height: 540px)";

/** Half the length of a transition veil between two scenes, in screens. */
export const VEIL = 0.35;

/** The share of a scene's pinned stretch covered by one veil. `len` is the
 *  scene's track length in screens. */
export const veilShare = (len: number) => VEIL / Math.max(0.1, len - 1);
