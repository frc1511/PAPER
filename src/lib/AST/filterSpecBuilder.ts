import type { FilterSpec, Op } from "./types";

export function condition(lhs: string, op: Op, rhs: string): FilterSpec {
  return { type: "condition", lhs, op, rhs };
}

export function and(children: FilterSpec[]): FilterSpec {
  return {
    type: "group",
    logic: "and",
    children: children,
  };
}

export function or(children: FilterSpec[]): FilterSpec {
  return {
    type: "group",
    logic: "or",
    children: children,
  };
}
