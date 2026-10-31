import { describe, expect, it } from "vitest";
import { COUNTDOWN_ENABLED, getLaunchState, isSiteOpen, LAUNCH_AT } from "./launch";

describe("December 1 launch", () => {
  it("uses midnight December 1, 2026 in Pakistan", () => {
    expect(LAUNCH_AT).toBe(Date.UTC(2026, 10, 30, 19));
  });

  it("keeps the site hidden until the deadline", () => {
    expect(getLaunchState(LAUNCH_AT - 1000)).toEqual({
      launched: false, days: 0, hours: 0, minutes: 0, seconds: 1,
    });
  });

  it("opens the site at the deadline", () => {
    expect(getLaunchState(LAUNCH_AT).launched).toBe(true);
  });

  it("never shows negative countdown values after launch", () => {
    expect(getLaunchState(LAUNCH_AT + 86400000)).toEqual({
      launched: true, days: 0, hours: 0, minutes: 0, seconds: 0,
    });
  });

  it("bypasses the countdown only in development or review", () => {
    expect(COUNTDOWN_ENABLED).toBe(false);
    expect(isSiteOpen(LAUNCH_AT - 1000, { dev: true, reviewBuild: false, hostname: "localhost" })).toBe(true);
    expect(isSiteOpen(LAUNCH_AT - 1000, { dev: false, reviewBuild: true, hostname: "dignitas-events.com" })).toBe(true);
  });
  it("preserves launch controls on every public host", () => {
    for (const hostname of ["dignitas-events.com", "www.dignitas-events.com", "darbar.dignitas-events.com", "aster.dignitas-events.com", "dignitas-events.lovable.app"]) {
      expect(isSiteOpen(LAUNCH_AT - 1000, { dev: false, reviewBuild: false, hostname })).toBe(false);
      expect(isSiteOpen(LAUNCH_AT, { dev: false, reviewBuild: false, hostname })).toBe(true);
    }
  });
});
