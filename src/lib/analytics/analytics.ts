import type { AnalyticsEventName, AnalyticsEvents } from "./events";

/** Where events go. Phase 1 plugs the chosen vendor in here; only the provider calls its code. */
export interface AnalyticsProvider {
  send<TName extends AnalyticsEventName>(name: TName, properties: AnalyticsEvents[TName]): void;
}

export interface Analytics {
  /** Sends an event from the event list, or drops it while the user has not consented. */
  track<TName extends AnalyticsEventName>(name: TName, properties: AnalyticsEvents[TName]): void;
  /** Records the user's consent choice; after a withdrawal nothing more is sent. */
  setConsent(isGranted: boolean): void;
}

/** The default provider: it sends nothing until phase 1 chooses an analytics vendor. */
export const SILENT_PROVIDER: AnalyticsProvider = {
  send() {
    // Deliberately empty: no vendor is chosen yet.
  },
};

/**
 * Creates the send function behind a consent gate. Consent starts withheld: every product event
 * is non-essential. On the server, create one per request from that user's consent.
 */
export function createAnalytics(provider: AnalyticsProvider = SILENT_PROVIDER): Analytics {
  let hasConsent = false;

  return {
    track(name, properties) {
      if (hasConsent) provider.send(name, properties);
    },
    setConsent(isGranted) {
      hasConsent = isGranted;
    },
  };
}

/** The one instance for client components; the consent prompt (a launch item) calls `setConsent`. */
export const BROWSER_ANALYTICS = createAnalytics();
