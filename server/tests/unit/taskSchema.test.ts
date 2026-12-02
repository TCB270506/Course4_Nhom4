import { describe, expect, it } from "vitest";
import { createTaskSchema, idSchema } from "../../src/schemas/task.js";

describe("createTaskSchema", () => {
  it("accepts a title of exactly 120 characters and rejects 121", () => {
    expect(createTaskSchema.safeParse({ title: "a".repeat(120) }).success).toBe(true);

    const tooLong = createTaskSchema.safeParse({ title: "a".repeat(121) });
    expect(tooLong.success).toBe(false);
    expect(tooLong.error?.issues[0]?.message).toBe("Title must be at most 120 characters");
  });

  it("turns a due date into UTC midnight and '' into null", () => {
    const withDate = createTaskSchema.parse({ title: "x", dueDate: "2026-12-15" });
    expect(withDate.dueDate?.toISOString()).toBe("2026-12-15T00:00:00.000Z");

    expect(createTaskSchema.parse({ title: "x", dueDate: "" }).dueDate).toBeNull();
  });
});

describe("idSchema", () => {
  it.each(["0", "-1", "1.5", "abc"])("rejects id %s", (raw) => {
    expect(idSchema.safeParse(raw).success).toBe(false);
  });
});
