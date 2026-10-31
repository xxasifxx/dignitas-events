import { describe, expect, it } from "vitest";
import { catalogueSource, PUBLIC_CATALOGUE_READY, PUBLIC_DEMO_ENABLED } from "./release";

const publicHosts = ["dignitas-events.com", "www.dignitas-events.com", "dignitas-events.lovable.app", "noor.dignitas-events.com"];

describe("temporary public mock catalogue", () => {
  it("opens the complete practice catalogue on all public domains", () => {
    expect(PUBLIC_DEMO_ENABLED).toBe(true);
    for (const hostname of publicHosts) {
      expect(catalogueSource({ dev: false, reviewBuild: false, hostname })).toBe("practice");
    }
  });

  it("restores public restrictions when the demo switch is turned off", () => {
    expect(PUBLIC_CATALOGUE_READY).toBe(false);
    for (const hostname of publicHosts) {
      expect(catalogueSource({ dev: false, reviewBuild: false, hostname }, false)).toBe("none");
    }
  });

  it("keeps review access when the public demo is disabled", () => {
    expect(catalogueSource({ dev: true, reviewBuild: false, hostname: "localhost" }, false)).toBe("practice");
    expect(catalogueSource({ dev: false, reviewBuild: true, hostname: "dignitas-events.com" }, false)).toBe("practice");
    expect(catalogueSource({ dev: false, reviewBuild: false, hostname: "id-preview--example.lovable.app" }, false)).toBe("practice");
  });
});