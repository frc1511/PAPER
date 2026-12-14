import {
  type ASTContext,
  type FilterSpec,
  maintainTokenTypes,
  type ResolvedFilterSpec,
  type Value,
} from "./types";

const arrayRegex = /\[(.*)\]/;
const stringRegex = /^(["'])(?:\\.|(?!\1).)*\1$/;

function resolveLiteral(value: string) {
  if (!Number.isNaN(parseFloat(value))) {
    return parseFloat(value);
  }
  const stringMatches = value.match(stringRegex);
  if (stringMatches) {
    return value.slice(1, value.length - 1);
  }
  return null;
}

export function resolveToken(value: string, context: ASTContext): Value {
  // Handle strings / numbers
  const resolvedValue = resolveLiteral(value);
  if (resolvedValue !== null)
    return {
      type: "literal",
      isArray: false,
      value: resolvedValue,
    };

  // Handle arrays
  const possibleArray = value.match(arrayRegex);

  if (possibleArray?.[0] && possibleArray?.[1]) {
    const internalResolved = possibleArray?.[1]
      .split(",")
      .map((nextValue) => resolveToken(nextValue.trim(), context));
    return {
      type: "literal",
      isArray: true,
      value: internalResolved,
    };
  }

  // Test if the token is a object
  const brokenValue = value.split(".");
  if (brokenValue.length === 0) {
    // No Value
    return {
      type: "literal",
      isArray: false,
      value: "",
    };
  } else if (brokenValue.length > 2) {
    // More than 1 dot (we don't support nested objects)
    throw SyntaxError(`Value is not allowed, too many dots: "${value}"`);
  } else if (brokenValue.length === 1) {
    // No dot, but there is a value, see if its a variable
    const proposedVariableName = brokenValue[0];
    const possibleVariables = context.vars.filter(
      (var_) => var_.name === proposedVariableName,
    );

    if (possibleVariables.length === 0) {
      throw SyntaxError(
        `This value is for a variable that does not exist: "${value}"`,
      );
    } else if (possibleVariables.length > 1) {
      throw SyntaxError(`This value can match multiple variables: "${value}"`);
    }

    return {
      type: "literal",
      isArray: false,
      value: possibleVariables[0].value,
    };
  }

  // Match to the correct object provided by context
  const [proposedObjectName, proposedObjectKey] = brokenValue;
  const possibleObjects = context.objects.filter(
    (obj) => obj.name === proposedObjectName,
  );

  if (possibleObjects.length === 0) {
    throw SyntaxError(
      `This value is for a object that does not exist: "${value}"`,
    );
  } else if (possibleObjects.length > 1) {
    throw SyntaxError(`This value can match multiple objects: "${value}"`);
  }

  // Search for the key (variable name) in the object
  const possibleVariables = possibleObjects[0].options.filter(
    (var_) => var_.name === proposedObjectKey,
  );
  if (possibleVariables.length === 0) {
    throw SyntaxError(
      `This value is for a variable that does not exist under the object "${possibleObjects[0].name}": "${value}"`,
    );
  } else if (possibleVariables.length > 1) {
    throw SyntaxError(
      `This value can match multiple variables under the object "${possibleObjects[0].name}": "${value}"`,
    );
  }

  let tokenType = "literal";
  if (maintainTokenTypes.includes(possibleObjects[0].name)) {
    tokenType = possibleObjects[0].name;
  }
  if (possibleVariables[0].declaredType) {
    tokenType = possibleVariables[0].declaredType;
  }

  return {
    type: tokenType,
    isArray: false,
    value: possibleVariables[0].value,
  };
}

export default function parseTokens(
  filterSpec: FilterSpec,
  context: ASTContext,
  depth: number = 0,
): ResolvedFilterSpec {
  if (depth > 100) {
    throw RangeError("FilterSpec depth is > 100, this is over the limit");
  }

  if (filterSpec.type === "group") {
    if (filterSpec.children.length > 100) {
      throw RangeError("FilterSpec child length > 100, this is over the limit");
    }

    const childResolvedFilterSpecs = filterSpec.children.map((filterSpec) =>
      parseTokens(filterSpec, context, depth + 1),
    );

    return {
      type: "group",
      logic: filterSpec.logic,
      children: childResolvedFilterSpecs,
    };
  }

  const rhsResolved = resolveToken(filterSpec.rhs, context);
  const lhsResolved = resolveToken(filterSpec.lhs, context);

  return {
    type: "condition",
    rhs: rhsResolved,
    op: filterSpec.op,
    lhs: lhsResolved,
  };
}
