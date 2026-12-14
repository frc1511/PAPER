import type { UnresolvedTask } from "../networking/types";

export type ComparisonItem = UnresolvedTask;

export const Ops = [
  "eq",
  "neq",
  "gt",
  "lt",
  "gte",
  "lte",
  "in",
  "containsAny",
] as const;

export type Op = (typeof Ops)[number];

export type FilterSpec =
  | { type: "condition"; lhs: string; op: Op; rhs: string }
  | { type: "group"; logic: "and" | "or"; children: FilterSpec[] };

export type Value = {
  type: "literal" | keyof ComparisonItem | string;
} & (
  | {
      isArray: false;
      value: string | number | null;
    }
  | {
      isArray: true;
      value: Value[];
    }
);

export type ResolvedFilterSpec =
  | { type: "condition"; lhs: Value; op: Op; rhs: Value }
  | { type: "group"; logic: "and" | "or"; children: ResolvedFilterSpec[] };

export type ASTContextVariable = {
  name: string;
  declaredType?: string;
  value: string | number | null;
};

export type ASTContextObject = {
  name: string;
  options: ASTContextVariable[];
};

export type ASTContext = {
  vars: ASTContextVariable[];
  objects: ASTContextObject[];
};

export const maintainTokenTypes: Value["type"][] = [
  "priority",
  "machine",
  "status",
  "due",
  "subteam",
] as const;
