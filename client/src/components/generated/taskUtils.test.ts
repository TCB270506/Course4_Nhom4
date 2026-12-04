import { describe, expect, it } from "vitest";
import { formatDueDate, initials, isOverdue } from "./taskUtils";

// "Quá hạn" label shown by the new Tasks UI (Lab 06). Two "today" values so nothing is hard-coded.
describe("isOverdue", () => {
  it("is true for a due date before today when the task is not done", () => {
    expect(isOverdue({ dueDate: "2026-11-28T00:00:00.000Z", status: "todo" }, "2026-12-04")).toBe(true);
    expect(isOverdue({ dueDate: "2026-03-01T00:00:00.000Z", status: "in_progress" }, "2026-03-02")).toBe(true);
  });

  it("is false when the task is done, due today/later, or has no due date", () => {
    expect(isOverdue({ dueDate: "2026-11-28T00:00:00.000Z", status: "done" }, "2026-12-04")).toBe(false);
    expect(isOverdue({ dueDate: "2026-12-04T00:00:00.000Z", status: "todo" }, "2026-12-04")).toBe(false);
    expect(isOverdue({ dueDate: "2026-12-10T00:00:00.000Z", status: "todo" }, "2026-12-04")).toBe(false);
    expect(isOverdue({ dueDate: null, status: "todo" }, "2026-12-04")).toBe(false);
  });
});

describe("formatDueDate / initials", () => {
  it("formats API dates as dd/mm/yyyy and missing dates as a dash", () => {
    expect(formatDueDate("2026-12-15T00:00:00.000Z")).toBe("15/12/2026");
    expect(formatDueDate(null)).toBe("—");
  });

  it("builds initials from first and last word", () => {
    expect(initials("Nguyễn Thị Lan")).toBe("NL");
    expect(initials("Minh")).toBe("MI");
  });
});
