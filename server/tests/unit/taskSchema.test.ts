import { describe, expect, it } from "vitest";
import { createTaskSchema, updateTaskSchema } from "../../src/schemas/task.js";

// Unit tests for the zod rules (no HTTP, no DB).

describe("createTaskSchema", () => {
  it("accepts a title of 120 characters (upper boundary)", () => {
    const result = createTaskSchema.safeParse({ title: "a".repeat(120) });
    expect(result.success).toBe(true);
  });

  it("rejects a title of 121 characters", () => {
    const result = createTaskSchema.safeParse({ title: "a".repeat(121) });
    expect(result.success).toBe(false);
    expect(result.error?.issues[0]?.message).toBe("Title must be at most 120 characters");
  });

  it("trims the title and turns an empty assignee into null (US-02 AC3: unassigned)", () => {
    const result = createTaskSchema.parse({ title: "  Viết PRD  ", assignee: "  " });
    expect(result.title).toBe("Viết PRD");
    expect(result.assignee).toBeNull();
  });

  it("converts dueDate 'YYYY-MM-DD' to UTC midnight and '' to null", () => {
    expect(createTaskSchema.parse({ title: "t", dueDate: "2026-12-15" }).dueDate).toEqual(
      new Date("2026-12-15T00:00:00.000Z"),
    );
    expect(createTaskSchema.parse({ title: "t", dueDate: "" }).dueDate).toBeNull();
  });
});

describe("updateTaskSchema", () => {
  it("rejects an empty body with 'Nothing to update'", () => {
    const result = updateTaskSchema.safeParse({});
    expect(result.success).toBe(false);
    expect(result.error?.issues[0]?.message).toBe("Nothing to update");
  });
});
