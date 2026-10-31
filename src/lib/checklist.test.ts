import { describe, expect, it } from "vitest";
import { parseChecklist, checklistText } from "./checklist";

describe("event checklist", () => {
  it("keeps the event's timing, action and responsible role", () => {
    expect(parseChecklist("[ ] Before guest arrival | Check courtyard rain cover | Venue manager" )).toEqual([{ timing: "Before guest arrival", action: "Check courtyard rain cover", owner: "Venue manager" }]);
  });
  it("excludes incomplete streaming lines", () => {
    expect(parseChecklist("[ ] Before arrival | Check cover | Venue manager\n[ ] Before dinner | Check")).toHaveLength(1);
  });
  it("exports completed and outstanding tasks separately", () => {
    const items = parseChecklist("[ ] Setup | Check microphones | Sound operator\n[ ] Closing | Count equipment | Venue manager");
    expect(checklistText(items, new Set([0]))).toBe("[x] Setup | Check microphones | Sound operator\n[ ] Closing | Count equipment | Venue manager");
  });
});