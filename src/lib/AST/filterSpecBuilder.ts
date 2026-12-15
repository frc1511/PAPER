import type { FilterSpec, Op } from "./types";

export function condition(lhs: string, op: Op, rhs: string): FilterSpec {
  return { type: "condition", lhs, op, rhs };
}
