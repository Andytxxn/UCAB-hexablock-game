import type { Href, ImperativeRouter } from 'expo-router';

/**
 * Opens a screen with nothing under it, so Back never returns to what was left behind: used when the player signs
 * in or out, or enters as a guest.
 */
export function startOver(router: ImperativeRouter, href: Href): void {
  if (router.canDismiss()) router.dismissAll();
  router.replace(href);
}
