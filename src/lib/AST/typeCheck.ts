import type { ResolvedFilterSpec } from "./types";

export default function typeCheck(
  resolvedFilterSpec: ResolvedFilterSpec,
  depth: number = 0,
): boolean {
  if (resolvedFilterSpec.type === "group") {
    return resolvedFilterSpec.children.every((filterSpec) =>
      typeCheck(filterSpec, depth + 1),
    );
  }

  if (resolvedFilterSpec.lhs.type !== resolvedFilterSpec.rhs.type) {
    return false;
  }
  return true;
}
