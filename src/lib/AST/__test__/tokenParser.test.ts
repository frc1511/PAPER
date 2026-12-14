import { describe, expect, it } from "vitest";
import { condition } from "../filterSpecBuilder";
import parseTokens from "../parseTokens";
import type { ASTContext, FilterSpec, ResolvedFilterSpec } from "../types";

const noContext: ASTContext = {
  vars: [],
  objects: [],
};

const basicSpec = condition("123.997", "eq", "-1.02");

const resolvedBasicSpec: ResolvedFilterSpec = {
  type: "condition",
  lhs: { isArray: false, type: "literal", value: 123.997 },
  op: "eq",
  rhs: { isArray: false, type: "literal", value: -1.02 },
};

describe("parseTokens - conditions", () => {
  it("resolves a condition with both sides as numeric literals", () => {
    expect(parseTokens(basicSpec, noContext)).toStrictEqual(resolvedBasicSpec);
  });

  it("resolves a condition whose sides contain trailing junk and quoted strings", () => {
    expect(
      parseTokens(
        {
          type: "condition",
          lhs: "-4295.2841..[...]{*}",
          op: "neq",
          rhs: `"'\\"\\"'"`,
        },
        noContext,
      ),
    ).toStrictEqual({
      type: "condition",
      lhs: { isArray: false, type: "literal", value: -4295.2841 },
      op: "neq",
      rhs: { isArray: false, type: "literal", value: `'\\"\\"'` },
    });
  });
});

describe("parseTokens - groups", () => {
  it("resolves an AND group with all children resolved", () => {
    expect(
      parseTokens(
        {
          type: "group",
          logic: "and",
          children: [basicSpec, basicSpec],
        },
        noContext,
      ),
    ).toStrictEqual({
      type: "group",
      logic: "and",
      children: [resolvedBasicSpec, resolvedBasicSpec],
    });
  });

  it("resolves an OR group with all children resolved", () => {
    expect(
      parseTokens(
        {
          type: "group",
          logic: "or",
          children: [basicSpec, basicSpec],
        },
        noContext,
      ),
    ).toStrictEqual({
      type: "group",
      logic: "or",
      children: [resolvedBasicSpec, resolvedBasicSpec],
    });
  });
});

describe("parseTokens - error handling", () => {
  it("throws a RangeError when the group depth exceeds the limit", () => {
    let spec: FilterSpec = basicSpec;
    for (let i = 0; i < 101; i++) {
      spec = { type: "group", logic: "and", children: [spec] };
    }
    expect(() => parseTokens(spec, noContext)).toThrow(RangeError);
  });

  it("throws a RangeError when the child length exceeds the limit", () => {
    const spec: FilterSpec = {
      type: "group",
      logic: "and",
      children: Array.from({ length: 101 }, () => basicSpec),
    };
    expect(() => parseTokens(spec, noContext)).toThrow(RangeError);
  });
});
