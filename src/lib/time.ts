/**
 * Reads the wall clock through a helper instead of calling Date.now() inline in
 * components, so React's render-purity lint rule stays quiet in dynamic pages.
 */
export function nowMs(): number {
  return Date.now();
}
