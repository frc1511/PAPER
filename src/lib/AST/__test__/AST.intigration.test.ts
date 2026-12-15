import { describe, expect, it } from "vitest";
import { ASTFilterSolvesTrue } from "../AST";
import { condition } from "../filterSpecBuilder";
import type { ASTContext, FilterSpec } from "../types";

const baseContext: ASTContext = {
  vars: [
    { name: "age", value: 25 },
    { name: "score", value: 90 },
    { name: "name", value: "Alice" },
    { name: "empty", value: null },
  ],
  objects: [],
};

describe("FilterSpecBuilder - functions as intended", () => {
  it("basic condition works", () => {
    expect(condition("age", "eq", "25")).toStrictEqual({
      type: "condition",
      lhs: "age",
      op: "eq",
      rhs: "25",
    });
  });
});

describe("ASTFilterSolvesTrue - basic comparisons", () => {
  it("solves equality (eq) when values match", () => {
    expect(ASTFilterSolvesTrue(condition("age", "eq", "25"), baseContext)).toBe(
      true,
    );
  });

  it("solves inequality (neq) when values differ", () => {
    expect(
      ASTFilterSolvesTrue(condition("age", "neq", "30"), baseContext),
    ).toBe(true);
  });

  it("solves less-than (lt)", () => {
    expect(ASTFilterSolvesTrue(condition("age", "lt", "30"), baseContext)).toBe(
      true,
    );
  });

  it("solves less-than-or-equal (lte)", () => {
    expect(
      ASTFilterSolvesTrue(condition("age", "lte", "25"), baseContext),
    ).toBe(true);
  });

  it("solves greater-than (gt)", () => {
    expect(
      ASTFilterSolvesTrue(condition("score", "gt", "80"), baseContext),
    ).toBe(true);
  });

  it("solves greater-than-or-equal (gte)", () => {
    expect(
      ASTFilterSolvesTrue(condition("score", "gte", "90"), baseContext),
    ).toBe(true);
  });

  it("returns false when equality does not hold", () => {
    expect(ASTFilterSolvesTrue(condition("age", "eq", "26"), baseContext)).toBe(
      false,
    );
  });

  it("returns false when comparing against a variable that resolves equal", () => {
    expect(
      ASTFilterSolvesTrue(condition("age", "eq", "age"), baseContext),
    ).toBe(true);
  });

  it("returns false for unknown operator", () => {
    expect(
      //@ts-expect-error
      ASTFilterSolvesTrue(condition("age", "unknown", "age"), baseContext),
    ).toBe(false);
  });
});

describe("ASTFilterSolvesTrue - literal types", () => {
  it("resolves quoted strings and compares them", () => {
    expect(
      ASTFilterSolvesTrue(condition("name", "eq", '"Alice"'), baseContext),
    ).toBe(true);
  });

  it("returns false when the number and string literals do not match", () => {
    // age resolves to the number 25, rhs "25" (unquoted) also number -> true
    expect(ASTFilterSolvesTrue(condition("age", "eq", "25"), baseContext)).toBe(
      true,
    );
    // name resolves to a string, rhs number 25 -> both literal type, but values differ
    expect(
      ASTFilterSolvesTrue(condition("name", "eq", "25"), baseContext),
    ).toBe(false);
  });
});

describe("ASTFilterSolvesTrue - groups", () => {
  it("solves an AND group when all children are true", () => {
    const spec: FilterSpec = {
      type: "group",
      logic: "and",
      children: [condition("age", "eq", "25"), condition("score", "gt", "80")],
    };
    expect(ASTFilterSolvesTrue(spec, baseContext)).toBe(true);
  });

  it("solves an OR group when at least one child is true", () => {
    const spec: FilterSpec = {
      type: "group",
      logic: "or",
      children: [condition("age", "eq", "99"), condition("score", "gt", "80")],
    };
    expect(ASTFilterSolvesTrue(spec, baseContext)).toBe(true);
  });

  it("returns false for an AND group when any child is false", () => {
    const spec: FilterSpec = {
      type: "group",
      logic: "and",
      children: [condition("age", "eq", "25"), condition("score", "gt", "999")],
    };
    expect(ASTFilterSolvesTrue(spec, baseContext)).toBe(false);
  });

  it("returns false for an OR group when all children are false", () => {
    const spec: FilterSpec = {
      type: "group",
      logic: "or",
      children: [condition("age", "eq", "99"), condition("score", "gt", "999")],
    };
    expect(ASTFilterSolvesTrue(spec, baseContext)).toBe(false);
  });

  it("solves nested groups", () => {
    const spec: FilterSpec = {
      type: "group",
      logic: "and",
      children: [
        {
          type: "group",
          logic: "or",
          children: [
            condition("age", "eq", "99"),
            condition("age", "eq", "25"),
          ],
        },
        condition("score", "gte", "90"),
      ],
    };
    expect(ASTFilterSolvesTrue(spec, baseContext)).toBe(true);
  });
});

describe("ASTFilterSolvesTrue - type checking", () => {
  it("returns false when the lhs and rhs resolve to different types", () => {
    const context: ASTContext = {
      vars: [],
      objects: [
        {
          name: "status",
          options: [{ name: "level", declaredType: "status", value: 0 }],
        },
      ],
    };
    // lhs "status.level" resolves to type "status" (maintained token),
    // rhs 0 resolves to type number -> type mismatch -> false.
    expect(
      ASTFilterSolvesTrue(condition("status.level", "eq", "0"), context),
    ).toBe(false);
  });

  it("returns true when the lhs and rhs resolve to the same type", () => {
    const context: ASTContext = {
      vars: [],
      objects: [
        {
          name: "task",
          options: [{ name: "status", declaredType: "status", value: 0 }],
        },
        {
          name: "status",
          options: [{ name: "inProgress", value: 0 }],
        },
      ],
    };
    expect(
      ASTFilterSolvesTrue(
        condition("task.status", "eq", "status.inProgress"),
        context,
      ),
    ).toBe(true);
  });
});

describe("ASTFilterSolvesTrue - null values", () => {
  it("solves equality (eq) when both sides are null", () => {
    expect(
      ASTFilterSolvesTrue(condition("empty", "eq", "empty"), baseContext),
    ).toBe(true);
  });

  it("returns false for inequality (neq) when both sides are null", () => {
    expect(
      ASTFilterSolvesTrue(condition("empty", "neq", "empty"), baseContext),
    ).toBe(false);
  });

  it("returns false for ordering comparisons when a side is null", () => {
    expect(
      ASTFilterSolvesTrue(condition("empty", "lt", "25"), baseContext),
    ).toBe(false);
    expect(
      ASTFilterSolvesTrue(condition("empty", "gt", "25"), baseContext),
    ).toBe(false);
  });
});
