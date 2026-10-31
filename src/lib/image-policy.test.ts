import { describe, expect, it } from "vitest";
import { prefersSmallImages } from "./image-policy";

describe("slow-connection image policy", () => {
  it("uses small photos when data saving is enabled", () => {
    expect(prefersSmallImages({ saveData: true, effectiveType: "4g" })).toBe(true);
    expect(prefersSmallImages({ saveData: false, effectiveType: "4g" })).toBe(false);
  });
  it("uses small photos on slow mobile connections", () => {
    for (const effectiveType of ["slow-2g", "2g", "3g"]) expect(prefersSmallImages({ effectiveType })).toBe(true);
    expect(prefersSmallImages()).toBe(false);
  });
});