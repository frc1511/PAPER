import type { ResolvedFilterSpec } from "./types";

export default function filterSolveAST(
  resolvedFilterSpec: ResolvedFilterSpec,
  depth: number = 0,
): boolean {
  if (resolvedFilterSpec.type === "group") {
    const recurse = (filterSpec: ResolvedFilterSpec) =>
      filterSolveAST(filterSpec, depth + 1);

    if (resolvedFilterSpec.logic === "and")
      return resolvedFilterSpec.children.every(recurse);
    else return resolvedFilterSpec.children.some(recurse);
  }

  const lhs = resolvedFilterSpec.lhs.value;
  const rhs = resolvedFilterSpec.rhs.value;

  if (lhs === null || rhs === null) {
    // biome-ignore format: Logic readability
    switch (resolvedFilterSpec.op) {
      case "eq":  return lhs === rhs;
      case "neq": return lhs !== rhs;
      default:
        return false;
    }
  }

  // biome-ignore format: Logic readability
  switch (resolvedFilterSpec.op) {
    case "eq":  return lhs === rhs;
    case "neq": return lhs !== rhs;
    case "lt":  return lhs <   rhs;
    case "lte": return lhs <=  rhs;
    case "gt":  return lhs >   rhs;
    case "gte": return lhs >=  rhs;
    default:
      return false;
  }
}
