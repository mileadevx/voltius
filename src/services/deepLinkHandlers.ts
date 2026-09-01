import { isNavigateIntent } from "@/services/deepLinkUrl";
import type { NavigateIntent, UnpromptedIntent } from "@/services/deepLinkUrl";
import { useUIStore } from "@/stores/uiStore";



/**
 * Navigate routes only move the user somewhere they could already go, so none
 * of these branches performs an action: `billing` opens the account section
 * rather than starting a checkout, and an unknown notification id opens the
 * centre on the full list.
 */
function handleNavigate(intent: NavigateIntent): void {
  const ui = useUIStore.getState();
  switch (intent.route) {
    case "notification":
      ui.openNotificationCenter(intent.entryId);
      return;
    case "settings":
      ui.openSettings(intent.section);
      return;
    default:
      void intent;
  }
}

/**
 * Unprompted routes act without asking, so every failure path here has to end
 * in a toast rather than a rejected promise: the caller is an event listener.
 */
export function handleUnpromptedIntent(intent: UnpromptedIntent): void {
  // Routed by trust class rather than by a second list of route names, so
  // adding a navigate route means touching `TRUST` and `handleNavigate` only.
  if (isNavigateIntent(intent)) {
    handleNavigate(intent);
    return;
  }
  void intent;
}
