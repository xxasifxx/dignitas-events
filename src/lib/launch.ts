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