import { currentReleaseContext, isReviewHost, type ReleaseContext } from "./release";
// December 1, 2026 at midnight in Pakistan (UTC+05:00).
export const LAUNCH_AT = new Date("2026-12-01T00:00:00+05:00").getTime();

export function getLaunchState(now: number) {
  const remaining = Math.max(0, Math.ceil((LAUNCH_AT - now) / 1000));
  return {
    launched: now >= LAUNCH_AT,
    days: Math.floor(remaining / 86400),
    hours: Math.floor((remaining % 86400) / 3600),
    minutes: Math.floor((remaining % 3600) / 60),
    seconds: remaining % 60,
  };
}
/**
 * Single switch for the countdown gate. While it is off the site is open to
 * every visitor on every host; turn it back on to restore the pre-launch
 * countdown. Public catalogue release remains a separate control.
 */
export const COUNTDOWN_ENABLED = false;

export const isSiteOpen = (now: number, _ctx: ReleaseContext = currentReleaseContext()) =>
  getLaunchState(now).launched || !COUNTDOWN_ENABLED;
