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
 * Owner directive (2026-10-31): the countdown is off so every page opens as it
 * will after launch. LAUNCH_AT stays the launch date. Release readiness, not
 * this switch, still decides whether practice listings appear on public hosts.
 */
export const COUNTDOWN_ENABLED = false;

export const isSiteOpen = (now: number) => !COUNTDOWN_ENABLED || getLaunchState(now).launched;
