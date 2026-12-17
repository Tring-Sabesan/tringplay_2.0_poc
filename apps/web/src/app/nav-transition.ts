/**
 * Maps Link `transitionTypes` to the CSS classes in globals.css. Forward/back links slide; any
 * other navigation (menu, footer, router.push, ...) gets the default fade, so every page change animates.
 */
export const NAV_TRANSITION = {
  "nav-forward": "nav-forward",
  "nav-back": "nav-back",
  default: "nav-fade",
} as const;
