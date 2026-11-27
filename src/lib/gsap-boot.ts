/**
 * GSAP 3.15 ships `"sideEffects": false` — webpack can tree-shake CSSPlugin
 * out of bare `import gsap from "gsap"`, then every opacity/x/scale tween
 * no-ops ("Invalid property … Missing plugin?") and the intro freezes.
 *
 * Always import gsap from this module for DOM tweens.
 */
import gsap from "gsap";
import { CSSPlugin } from "gsap/CSSPlugin";

gsap.registerPlugin(CSSPlugin);

// Keep the registration as an observable side effect for bundlers
void (gsap.plugins as { css?: unknown }).css;

export default gsap;
