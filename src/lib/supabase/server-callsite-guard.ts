import { dirname, resolve } from "node:path";
import * as ts from "typescript";

const SERVER_COMPONENT_CLIENT = "createSupabaseServerComponentClient";
const SERVER_COMPONENT_MODULE_ALIAS = "@/lib/supabase/server";

export type TypeScriptSource = {
  path: string;
  source: string;
};

function isServerClientExpression(
  expression: ts.Expression,
  aliases: Set<string>,
  namespaceImports: Set<string>,
): boolean {
  if (
    ts.isParenthesizedExpression(expression) ||
    ts.isAsExpression(expression) ||
    ts.isTypeAssertionExpression(expression) ||
    ts.isSatisfiesExpression(expression) ||
    ts.isNonNullExpression(expression)
  ) {
    return isServerClientExpression(
      expression.expression,
      aliases,
      namespaceImports,
    );
  }
  return (
    (ts.isIdentifier(expression) && aliases.has(expression.text)) ||
    (ts.isPropertyAccessExpression(expression) &&
      ts.isIdentifier(expression.expression) &&
      namespaceImports.has(expression.expression.text) &&
      expression.name.text === SERVER_COMPONENT_CLIENT) ||
    (ts.isElementAccessExpression(expression) &&
      ts.isIdentifier(expression.expression) &&
      namespaceImports.has(expression.expression.text) &&
      (ts.isStringLiteral(expression.argumentExpression) ||
        ts.isNoSubstitutionTemplateLiteral(expression.argumentExpression)) &&
      expression.argumentExpression.text === SERVER_COMPONENT_CLIENT)
  );
}

function isServerClientDynamicImportAccess(
  expression: ts.Expression,
  sourceFile: ts.SourceFile,
): boolean {
  if (
    ts.isParenthesizedExpression(expression) ||
    ts.isAwaitExpression(expression) ||
    ts.isAsExpression(expression) ||
    ts.isTypeAssertionExpression(expression) ||
    ts.isSatisfiesExpression(expression) ||
    ts.isNonNullExpression(expression)
  ) {
    return isServerClientDynamicImportAccess(expression.expression, sourceFile);
  }

  const moduleExpression = ts.isPropertyAccessExpression(expression)
    ? expression.expression
    : ts.isElementAccessExpression(expression) &&
        (ts.isStringLiteral(expression.argumentExpression) ||
          ts.isNoSubstitutionTemplateLiteral(expression.argumentExpression))
      ? expression.expression
      : undefined;
  const exportName = ts.isPropertyAccessExpression(expression)
    ? expression.name.text
    : ts.isElementAccessExpression(expression) &&
        (ts.isStringLiteral(expression.argumentExpression) ||
          ts.isNoSubstitutionTemplateLiteral(expression.argumentExpression))
      ? expression.argumentExpression.text
      : undefined;

  return (
    exportName === SERVER_COMPONENT_CLIENT &&
    moduleExpression !== undefined &&
    isServerComponentModuleImport(
      moduleExpression,
      sourceFile,
      new Set(["require"]),
    )
  );
}

const visibleVariableDeclarationCache = new WeakMap<
  ts.SourceFile,
  WeakMap<ts.Identifier, ts.VariableDeclaration | undefined>
>();

function findVisibleVariableDeclaration(
  identifier: ts.Identifier,
  sourceFile: ts.SourceFile,
): ts.VariableDeclaration | undefined {
  let sourceCache = visibleVariableDeclarationCache.get(sourceFile);
  if (!sourceCache) {
    sourceCache = new WeakMap();
    visibleVariableDeclarationCache.set(sourceFile, sourceCache);
  }
  if (sourceCache.has(identifier)) return sourceCache.get(identifier);
  const declaration = findVisibleVariableDeclarationUncached(
    identifier,
    sourceFile,
  );
  sourceCache.set(identifier, declaration);
  return declaration;
}

function findVisibleVariableDeclarationUncached(
  identifier: ts.Identifier,
  sourceFile: ts.SourceFile,
): ts.VariableDeclaration | undefined {
  const usePosition = identifier.getStart(sourceFile);
  let isNestedInFunction = false;
  for (
    let parent: ts.Node | undefined = identifier.parent;
    parent && !ts.isSourceFile(parent);
    parent = parent.parent
  ) {
    if (ts.isFunctionLike(parent)) {
      isNestedInFunction = true;
      break;
    }
  }

  for (
    let scope: ts.Node | undefined = identifier.parent;
    scope;
    scope = scope.parent
  ) {
    if (!isLexicalScope(scope) && !ts.isFunctionLike(scope)) continue;
    let isNestedWithinThisScope = false;
    for (
      let parent: ts.Node | undefined = identifier.parent;
      parent && parent !== scope;
      parent = parent.parent
    ) {
      if (ts.isFunctionLike(parent)) {
        isNestedWithinThisScope = true;
        break;
      }
    }
    if (
      ts.isFunctionLike(scope) &&
      scope.parameters.some((parameter) =>
        bindingContainsName(parameter.name, identifier.text),
      )
    ) {
      return undefined;
    }

    let candidate: ts.VariableDeclaration | undefined;
    function visitScope(node: ts.Node) {
      if (node !== scope && (isLexicalScope(node) || ts.isFunctionLike(node))) {
        return;
      }
      if (
        ts.isVariableDeclaration(node) &&
        ts.isIdentifier(node.name) &&
        node.name.text === identifier.text &&
        (node.getStart(sourceFile) < usePosition ||
          (isNestedInFunction && isNestedWithinThisScope)) &&
        (!candidate ||
          node.getStart(sourceFile) > candidate.getStart(sourceFile))
      ) {
        candidate = node;
      }
      ts.forEachChild(node, visitScope);
    }

    visitScope(scope);
    if (candidate) return candidate;
  }

  return undefined;
}

function getNearestFunctionLike(
  node: ts.Node,
): ts.FunctionLikeDeclaration | undefined {
  for (
    let parent: ts.Node | undefined = node.parent;
    parent && !ts.isSourceFile(parent);
    parent = parent.parent
  ) {
    if (
      ts.isFunctionDeclaration(parent) ||
      ts.isFunctionExpression(parent) ||
      ts.isArrowFunction(parent) ||
      ts.isMethodDeclaration(parent) ||
      ts.isConstructorDeclaration(parent) ||
      ts.isGetAccessorDeclaration(parent) ||
      ts.isSetAccessorDeclaration(parent)
    ) {
      return parent;
    }
  }
  return undefined;
}

function isFunctionWriteRelevantBeforeUse(
  write: ts.Node,
  use: ts.Node,
  sourceFile: ts.SourceFile,
): boolean {
  const writeFunction = getNearestFunctionLike(write);
  if (!writeFunction) return true;
  const activeWriteFunction = writeFunction;

  const useFunction = getNearestFunctionLike(use);
  if (!useFunction || writeFunction === useFunction) return true;
  const activeUseFunction = useFunction;

  for (
    let parent: ts.Node | undefined = activeUseFunction.parent;
    parent && !ts.isSourceFile(parent);
    parent = parent.parent
  ) {
    if (parent === writeFunction) return true;
  }

  let functionName: string | undefined;
  if (
    ts.isFunctionDeclaration(activeWriteFunction) &&
    activeWriteFunction.name
  ) {
    functionName = activeWriteFunction.name.text;
  } else if (
    (ts.isArrowFunction(activeWriteFunction) ||
      ts.isFunctionExpression(activeWriteFunction)) &&
    ts.isVariableDeclaration(activeWriteFunction.parent) &&
    ts.isIdentifier(activeWriteFunction.parent.name)
  ) {
    functionName = activeWriteFunction.parent.name.text;
  }
  if (!functionName) return true;

  const aliasNames = new Set([functionName]);
  let changed = true;
  while (changed) {
    changed = false;
    function visitAliases(node: ts.Node) {
      if (
        ts.isVariableDeclaration(node) &&
        ts.isIdentifier(node.name) &&
        node.initializer &&
        ts.isIdentifier(node.initializer) &&
        aliasNames.has(node.initializer.text) &&
        !aliasNames.has(node.name.text)
      ) {
        aliasNames.add(node.name.text);
        changed = true;
      }
      ts.forEachChild(node, visitAliases);
    }
    visitAliases(sourceFile);
  }

  let calledBeforeUse = false;
  function visitCalls(node: ts.Node) {
    if (
      ts.isCallExpression(node) &&
      ts.isIdentifier(node.expression) &&
      aliasNames.has(node.expression.text)
    ) {
      const callBinding = findVisibleVariableDeclaration(
        node.expression,
        sourceFile,
      );
      const isDirectFunctionCall =
        node.expression.text === functionName &&
        (ts.isFunctionDeclaration(activeWriteFunction)
          ? callBinding === undefined
          : callBinding === activeWriteFunction.parent);
      const isDirectAliasCall =
        node.expression.text !== functionName &&
        callBinding?.initializer &&
        ts.isIdentifier(callBinding.initializer) &&
        aliasNames.has(callBinding.initializer.text);
      if (isDirectFunctionCall || isDirectAliasCall) {
        const callFunction = getNearestFunctionLike(node);
        let callRunsInUseScope = callFunction === activeUseFunction;
        for (
          let parent: ts.Node | undefined = activeUseFunction.parent;
          parent && !ts.isSourceFile(parent);
          parent = parent.parent
        ) {
          if (parent === callFunction) callRunsInUseScope = true;
        }
        const callRunsBeforeUse =
          (callFunction === undefined && activeUseFunction !== undefined) ||
          (callFunction !== undefined &&
            node.getStart(sourceFile) < use.getStart(sourceFile) &&
            callRunsInUseScope);
        if (callRunsBeforeUse) calledBeforeUse = true;
      }
    }
    ts.forEachChild(node, visitCalls);
  }
  visitCalls(sourceFile);
  return calledBeforeUse;
}

function findVisibleVariableValues(
  identifier: ts.Identifier,
  sourceFile: ts.SourceFile,
):
  | { declaration: ts.VariableDeclaration; expressions: ts.Expression[] }
  | undefined {
  const declaration = findVisibleVariableDeclaration(identifier, sourceFile);
  if (!declaration) return undefined;

  const usePosition = identifier.getStart(sourceFile);
  const expressions = declaration.initializer ? [declaration.initializer] : [];
  let lastWritePosition = declaration.getEnd();

  function isInsideFunction(): boolean {
    for (
      let parent: ts.Node | undefined = identifier.parent;
      parent && !ts.isSourceFile(parent);
      parent = parent.parent
    ) {
      if (ts.isFunctionLike(parent)) return true;
    }
    return false;
  }

  function isModuleInitializationWrite(node: ts.Node): boolean {
    for (
      let parent: ts.Node | undefined = node.parent;
      parent && !ts.isSourceFile(parent);
      parent = parent.parent
    ) {
      if (ts.isFunctionLike(parent)) return false;
    }
    return true;
  }

  const useRunsAfterModuleInitialization = isInsideFunction();

  function mayBeConditionalWrite(node: ts.BinaryExpression): boolean {
    for (
      let parent: ts.Node | undefined = node.parent;
      parent && !ts.isSourceFile(parent);
      parent = parent.parent
    ) {
      if (
        ts.isIfStatement(parent) ||
        ts.isConditionalExpression(parent) ||
        ts.isSwitchStatement(parent) ||
        ts.isCaseClause(parent) ||
        ts.isDefaultClause(parent) ||
        ts.isForStatement(parent) ||
        ts.isForInStatement(parent) ||
        ts.isForOfStatement(parent) ||
        ts.isWhileStatement(parent) ||
        ts.isDoStatement(parent) ||
        ts.isTryStatement(parent) ||
        ts.isCatchClause(parent) ||
        ts.isFunctionLike(parent)
      ) {
        return true;
      }
      if (
        ts.isBinaryExpression(parent) &&
        (parent.operatorToken.kind === ts.SyntaxKind.AmpersandAmpersandToken ||
          parent.operatorToken.kind === ts.SyntaxKind.BarBarToken ||
          parent.operatorToken.kind === ts.SyntaxKind.QuestionQuestionToken) &&
        node.getStart(sourceFile) >= parent.right.getStart(sourceFile)
      ) {
        return true;
      }
    }
    return false;
  }

  function visitWrites(node: ts.Node) {
    if (
      ts.isBinaryExpression(node) &&
      isReservedClientAssignmentOperator(node.operatorToken.kind) &&
      ts.isIdentifier(node.left) &&
      node.left.text === identifier.text &&
      node.getStart(sourceFile) > lastWritePosition &&
      (node.getStart(sourceFile) < usePosition ||
        (useRunsAfterModuleInitialization &&
          isModuleInitializationWrite(node))) &&
      isFunctionWriteRelevantBeforeUse(node, identifier, sourceFile) &&
      findVisibleVariableDeclaration(node.left, sourceFile) === declaration
    ) {
      if (
        node.operatorToken.kind === ts.SyntaxKind.EqualsToken &&
        !mayBeConditionalWrite(node)
      ) {
        expressions.splice(0, expressions.length, node.right);
      } else {
        expressions.push(node.right);
      }
      lastWritePosition = node.getStart(sourceFile);
    }
    ts.forEachChild(node, visitWrites);
  }

  visitWrites(sourceFile);
  return { declaration, expressions };
}

function resolveStaticAccessKeys(
  expression: ts.Expression | undefined,
  sourceFile: ts.SourceFile,
  visited = new Set<ts.VariableDeclaration>(),
): string[] | undefined {
  if (!expression) return undefined;
  if (
    ts.isParenthesizedExpression(expression) ||
    ts.isAsExpression(expression) ||
    ts.isTypeAssertionExpression(expression) ||
    ts.isSatisfiesExpression(expression) ||
    ts.isNonNullExpression(expression)
  ) {
    return resolveStaticAccessKeys(expression.expression, sourceFile, visited);
  }
  if (
    ts.isStringLiteral(expression) ||
    ts.isNoSubstitutionTemplateLiteral(expression) ||
    ts.isNumericLiteral(expression)
  ) {
    return [expression.text];
  }
  if (ts.isIdentifier(expression)) {
    const values = findVisibleVariableValues(expression, sourceFile);
    if (!values || visited.has(values.declaration)) return undefined;
    const nextVisited = new Set(visited).add(values.declaration);
    const resolved = values.expressions.flatMap(
      (value) => resolveStaticAccessKeys(value, sourceFile, nextVisited) ?? [],
    );
    return resolved.length > 0 && resolved.length <= 32
      ? [...new Set(resolved)]
      : undefined;
  }
  if (ts.isConditionalExpression(expression)) {
    const values = [
      ...(resolveStaticAccessKeys(expression.whenTrue, sourceFile, visited) ??
        []),
      ...(resolveStaticAccessKeys(expression.whenFalse, sourceFile, visited) ??
        []),
    ];
    return values.length > 0 && values.length <= 32
      ? [...new Set(values)]
      : undefined;
  }
  return undefined;
}

function getStoredServerClientReference(
  expression: ts.Expression,
  sourceFile: ts.SourceFile,
):
  | { declaration: ts.VariableDeclaration; expressions: ts.Expression[] }
  | undefined {
  const receiver = ts.isPropertyAccessExpression(expression)
    ? expression.expression
    : ts.isElementAccessExpression(expression)
      ? expression.expression
      : undefined;
  const propertyNames = ts.isPropertyAccessExpression(expression)
    ? [expression.name.text]
    : ts.isElementAccessExpression(expression)
      ? resolveStaticAccessKeys(expression.argumentExpression, sourceFile)
      : undefined;

  if (!receiver || !ts.isIdentifier(receiver) || !propertyNames?.length) {
    return undefined;
  }
  const resolvedPropertyNames = propertyNames;

  const storedValues = findVisibleVariableValues(receiver, sourceFile);
  if (!storedValues) return undefined;
  const containerDeclaration = storedValues.declaration;
  const expressions: ts.Expression[] = [];
  const containerAliasDeclarations = new Set([containerDeclaration]);

  function expandContainerAliases(
    candidates: ts.Expression[],
    visited: Set<ts.VariableDeclaration>,
  ): ts.Expression[] {
    return candidates.flatMap((candidate) => {
      if (!ts.isIdentifier(candidate)) return [candidate];
      const aliasValues = findVisibleVariableValues(candidate, sourceFile);
      if (!aliasValues || visited.has(aliasValues.declaration)) return [];
      containerAliasDeclarations.add(aliasValues.declaration);
      return expandContainerAliases(
        aliasValues.expressions,
        new Set(visited).add(aliasValues.declaration),
      );
    });
  }

  const possibleContainers = expandContainerAliases(
    storedValues.expressions,
    new Set([containerDeclaration]),
  );
  for (const initializer of possibleContainers) {
    if (ts.isObjectLiteralExpression(initializer)) {
      for (const property of initializer.properties) {
        if (
          ts.isShorthandPropertyAssignment(property) &&
          resolvedPropertyNames.includes(property.name.text)
        ) {
          expressions.push(property.name);
        }
        if (
          ts.isPropertyAssignment(property) &&
          (ts.isIdentifier(property.name) ||
            ts.isStringLiteral(property.name) ||
            ts.isNumericLiteral(property.name) ||
            ts.isNoSubstitutionTemplateLiteral(property.name)) &&
          resolvedPropertyNames.includes(property.name.text)
        ) {
          expressions.push(property.initializer);
        }
      }
    }

    if (
      ts.isArrayLiteralExpression(initializer) &&
      resolvedPropertyNames.some((propertyName) => /^\d+$/.test(propertyName))
    ) {
      for (const propertyName of resolvedPropertyNames) {
        if (!/^\d+$/.test(propertyName)) continue;
        const element = initializer.elements[Number(propertyName)];
        if (
          element &&
          !ts.isOmittedExpression(element) &&
          !ts.isSpreadElement(element)
        ) {
          expressions.push(element);
        }
      }
    }
  }

  const usePosition = expression.getStart(sourceFile);
  function slotWriteMayBeConditional(node: ts.BinaryExpression): boolean {
    for (
      let parent: ts.Node | undefined = node.parent;
      parent && !ts.isSourceFile(parent);
      parent = parent.parent
    ) {
      if (
        ts.isIfStatement(parent) ||
        ts.isConditionalExpression(parent) ||
        ts.isSwitchStatement(parent) ||
        ts.isCaseClause(parent) ||
        ts.isDefaultClause(parent) ||
        ts.isForStatement(parent) ||
        ts.isForInStatement(parent) ||
        ts.isForOfStatement(parent) ||
        ts.isWhileStatement(parent) ||
        ts.isDoStatement(parent) ||
        ts.isTryStatement(parent) ||
        ts.isCatchClause(parent) ||
        ts.isFunctionLike(parent)
      ) {
        return true;
      }
      if (
        ts.isBinaryExpression(parent) &&
        (parent.operatorToken.kind === ts.SyntaxKind.AmpersandAmpersandToken ||
          parent.operatorToken.kind === ts.SyntaxKind.BarBarToken ||
          parent.operatorToken.kind === ts.SyntaxKind.QuestionQuestionToken) &&
        node.getStart(sourceFile) >= parent.right.getStart(sourceFile)
      ) {
        return true;
      }
    }
    return false;
  }
  function visitSlotWrites(node: ts.Node) {
    if (
      !ts.isBinaryExpression(node) ||
      !isReservedClientAssignmentOperator(node.operatorToken.kind) ||
      node.getStart(sourceFile) >= usePosition
    ) {
      ts.forEachChild(node, visitSlotWrites);
      return;
    }

    const slotContainer =
      (ts.isPropertyAccessExpression(node.left) ||
        ts.isElementAccessExpression(node.left)) &&
      ts.isIdentifier(node.left.expression)
        ? node.left.expression
        : undefined;
    const slotContainerDeclaration = slotContainer
      ? findVisibleVariableDeclaration(slotContainer, sourceFile)
      : undefined;
    const slotKeys = ts.isPropertyAccessExpression(node.left)
      ? [node.left.name.text]
      : ts.isElementAccessExpression(node.left)
        ? resolveStaticAccessKeys(node.left.argumentExpression, sourceFile)
        : undefined;

    if (
      slotContainerDeclaration &&
      isFunctionWriteRelevantBeforeUse(node, expression, sourceFile) &&
      containerAliasDeclarations.has(slotContainerDeclaration) &&
      slotKeys?.some((key) => resolvedPropertyNames.includes(key))
    ) {
      if (
        node.operatorToken.kind === ts.SyntaxKind.EqualsToken &&
        !slotWriteMayBeConditional(node)
      ) {
        expressions.splice(0, expressions.length, node.right);
      } else {
        expressions.push(node.right);
      }
    }
    ts.forEachChild(node, visitSlotWrites);
  }
  visitSlotWrites(sourceFile);

  return expressions.length > 0
    ? { declaration: storedValues.declaration, expressions }
    : undefined;
}

function isServerClientReference(
  expression: ts.Expression,
  aliases: Set<string>,
  namespaceImports: Set<string>,
  sourceFile: ts.SourceFile,
  visitedDeclarations = new Set<ts.VariableDeclaration>(),
): boolean {
  if (
    isServerClientExpression(expression, aliases, namespaceImports) ||
    isServerClientDynamicImportAccess(expression, sourceFile)
  ) {
    return true;
  }

  const storedReferences = getStoredServerClientReference(
    expression,
    sourceFile,
  );
  if (
    !storedReferences ||
    visitedDeclarations.has(storedReferences.declaration)
  ) {
    return false;
  }

  const nextVisitedDeclarations = new Set(visitedDeclarations);
  nextVisitedDeclarations.add(storedReferences.declaration);
  return storedReferences.expressions.some((storedExpression) =>
    isServerClientReference(
      storedExpression,
      aliases,
      namespaceImports,
      sourceFile,
      nextVisitedDeclarations,
    ),
  );
}

function isServerClientInvocation(
  expression: ts.Expression,
  aliases: Set<string>,
  namespaceImports: Set<string>,
  sourceFile: ts.SourceFile,
): boolean {
  if (
    isServerClientReference(expression, aliases, namespaceImports, sourceFile)
  ) {
    return true;
  }
  if (
    isServerClientBoundExpression(
      expression,
      aliases,
      namespaceImports,
      sourceFile,
    )
  ) {
    return false;
  }
  if (
    ts.isCallExpression(expression) &&
    isServerClientBoundExpression(
      expression.expression,
      aliases,
      namespaceImports,
      sourceFile,
    )
  ) {
    return true;
  }
  if (
    ts.isPropertyAccessExpression(expression) &&
    (expression.name.text === "call" || expression.name.text === "apply")
  ) {
    return isServerClientReference(
      expression.expression,
      aliases,
      namespaceImports,
      sourceFile,
    );
  }
  if (
    ts.isElementAccessExpression(expression) &&
    (ts.isStringLiteral(expression.argumentExpression) ||
      ts.isNoSubstitutionTemplateLiteral(expression.argumentExpression)) &&
    (expression.argumentExpression.text === "call" ||
      expression.argumentExpression.text === "apply")
  ) {
    return isServerClientReference(
      expression.expression,
      aliases,
      namespaceImports,
      sourceFile,
    );
  }
  return false;
}

function isServerClientBoundExpression(
  expression: ts.Expression,
  aliases: Set<string>,
  namespaceImports: Set<string>,
  sourceFile: ts.SourceFile,
): boolean {
  if (!ts.isCallExpression(expression)) return false;
  const callee = expression.expression;
  const receiver = ts.isPropertyAccessExpression(callee)
    ? callee.expression
    : ts.isElementAccessExpression(callee) &&
        (ts.isStringLiteral(callee.argumentExpression) ||
          ts.isNoSubstitutionTemplateLiteral(callee.argumentExpression))
      ? callee.expression
      : undefined;
  const methodName = ts.isPropertyAccessExpression(callee)
    ? callee.name.text
    : ts.isElementAccessExpression(callee) &&
        (ts.isStringLiteral(callee.argumentExpression) ||
          ts.isNoSubstitutionTemplateLiteral(callee.argumentExpression))
      ? callee.argumentExpression.text
      : undefined;
  return (
    methodName === "bind" &&
    receiver !== undefined &&
    (isServerClientReference(receiver, aliases, namespaceImports, sourceFile) ||
      isServerClientBoundExpression(
        receiver,
        aliases,
        namespaceImports,
        sourceFile,
      ))
  );
}

function isReflectApplyInvocation(
  expression: ts.Expression,
  aliases: Set<string>,
  namespaceImports: Set<string>,
  reflectApplyAliases: Set<string>,
  sourceFile: ts.SourceFile,
): boolean {
  if (!ts.isCallExpression(expression)) return false;
  const callee = expression.expression;
  const methodName = ts.isPropertyAccessExpression(callee)
    ? callee.name.text
    : ts.isElementAccessExpression(callee) &&
        (ts.isStringLiteral(callee.argumentExpression) ||
          ts.isNoSubstitutionTemplateLiteral(callee.argumentExpression))
      ? callee.argumentExpression.text
      : undefined;
  const receiver = ts.isPropertyAccessExpression(callee)
    ? callee.expression
    : ts.isElementAccessExpression(callee)
      ? callee.expression
      : undefined;
  return (
    ((methodName === "apply" &&
      receiver !== undefined &&
      ts.isIdentifier(receiver) &&
      receiver.text === "Reflect") ||
      (ts.isIdentifier(callee) && reflectApplyAliases.has(callee.text))) &&
    expression.arguments[0] !== undefined &&
    (isServerClientReference(
      expression.arguments[0],
      aliases,
      namespaceImports,
      sourceFile,
    ) ||
      isServerClientBoundExpression(
        expression.arguments[0],
        aliases,
        namespaceImports,
        sourceFile,
      ))
  );
}

function isServerComponentModuleImport(
  expression: ts.Expression,
  sourceFile: ts.SourceFile,
  requireAliases: Set<string>,
): boolean {
  if (ts.isAwaitExpression(expression)) {
    return isServerComponentModuleImport(
      expression.expression,
      sourceFile,
      requireAliases,
    );
  }
  if (ts.isParenthesizedExpression(expression)) {
    return isServerComponentModuleImport(
      expression.expression,
      sourceFile,
      requireAliases,
    );
  }
  if (
    ts.isAsExpression(expression) ||
    ts.isTypeAssertionExpression(expression) ||
    ts.isSatisfiesExpression(expression) ||
    ts.isNonNullExpression(expression)
  ) {
    return isServerComponentModuleImport(
      expression.expression,
      sourceFile,
      requireAliases,
    );
  }
  if (
    !ts.isCallExpression(expression) ||
    !(
      expression.expression.kind === ts.SyntaxKind.ImportKeyword ||
      (ts.isIdentifier(expression.expression) &&
        requireAliases.has(expression.expression.text))
    ) ||
    (!ts.isStringLiteral(expression.arguments[0]) &&
      !ts.isIdentifier(expression.arguments[0]))
  ) {
    return false;
  }

  const argument = expression.arguments[0];
  const moduleSpecifiers = resolveLiteralStringExpression(
    argument,
    sourceFile,
    new Set(),
  );
  return (
    moduleSpecifiers?.some((moduleSpecifier) =>
      isServerComponentModuleSpecifier(moduleSpecifier, sourceFile.fileName),
    ) ?? false
  );
}

function isLexicalScope(node: ts.Node): boolean {
  return (
    ts.isSourceFile(node) ||
    ts.isBlock(node) ||
    ts.isModuleBlock(node) ||
    ts.isCaseBlock(node) ||
    ts.isForStatement(node) ||
    ts.isForInStatement(node) ||
    ts.isForOfStatement(node) ||
    ts.isCatchClause(node)
  );
}

function findVarStringAliasInScope(
  scope: ts.Node,
  identifier: ts.Identifier,
  sourceFile: ts.SourceFile,
  visitedAliases: Set<string>,
): string[] | undefined {
  const usePosition = identifier.getStart(sourceFile);
  let candidate: ts.VariableDeclaration | undefined;

  function visit(node: ts.Node) {
    if (node !== scope && ts.isFunctionLike(node)) return;
    if (
      ts.isVariableDeclaration(node) &&
      ts.isIdentifier(node.name) &&
      node.name.text === identifier.text &&
      node.initializer &&
      ts.isVariableDeclarationList(node.parent) &&
      node.parent.flags === ts.NodeFlags.None &&
      node.getStart(sourceFile) < usePosition &&
      resolveLiteralStringExpression(
        node.initializer,
        sourceFile,
        visitedAliases,
      ) &&
      (!candidate || node.getStart(sourceFile) > candidate.getStart(sourceFile))
    ) {
      candidate = node;
    }
    ts.forEachChild(node, visit);
  }

  visit(scope);
  if (!candidate?.initializer) return undefined;

  let resolvedValues = resolveLiteralStringExpression(
    candidate.initializer,
    sourceFile,
    visitedAliases,
  );
  let lastWritePosition = candidate.getEnd();

  function findAssignments(node: ts.Node) {
    if (node !== scope && ts.isFunctionLike(node)) return;
    if (
      ts.isBinaryExpression(node) &&
      node.operatorToken.kind === ts.SyntaxKind.EqualsToken &&
      ts.isIdentifier(node.left) &&
      node.left.text === identifier.text &&
      node.getStart(sourceFile) > lastWritePosition &&
      node.getStart(sourceFile) < usePosition
    ) {
      resolvedValues = resolveLiteralStringExpression(
        node.right,
        sourceFile,
        visitedAliases,
      );
      lastWritePosition = node.getStart(sourceFile);
    }
    ts.forEachChild(node, findAssignments);
  }

  findAssignments(scope);
  return resolvedValues;
}

function resolveLiteralStringExpression(
  expression: ts.Expression,
  sourceFile: ts.SourceFile,
  visitedAliases: Set<string>,
): string[] | undefined {
  if (
    ts.isParenthesizedExpression(expression) ||
    ts.isAsExpression(expression) ||
    ts.isTypeAssertionExpression(expression) ||
    ts.isSatisfiesExpression(expression) ||
    ts.isNonNullExpression(expression)
  ) {
    return resolveLiteralStringExpression(
      expression.expression,
      sourceFile,
      visitedAliases,
    );
  }
  if (
    ts.isStringLiteral(expression) ||
    ts.isNoSubstitutionTemplateLiteral(expression)
  ) {
    return [expression.text];
  }
  if (ts.isTemplateExpression(expression)) {
    let candidates = [expression.head.text];
    for (const span of expression.templateSpans) {
      const substitutions = resolveLiteralStringExpression(
        span.expression,
        sourceFile,
        visitedAliases,
      );
      if (!substitutions) return undefined;
      const nextCandidates = candidates.flatMap((prefix) =>
        substitutions.map(
          (substitution) => prefix + substitution + span.literal.text,
        ),
      );
      if (nextCandidates.length > 32) return undefined;
      candidates = nextCandidates;
    }
    return candidates;
  }
  if (ts.isIdentifier(expression)) {
    return findLiteralStringAlias(expression, sourceFile, visitedAliases);
  }
  if (ts.isConditionalExpression(expression)) {
    const branchValues = [
      resolveLiteralStringExpression(
        expression.whenTrue,
        sourceFile,
        visitedAliases,
      ),
      resolveLiteralStringExpression(
        expression.whenFalse,
        sourceFile,
        visitedAliases,
      ),
    ].flatMap((values) => values ?? []);
    return branchValues.length > 0 ? [...new Set(branchValues)] : undefined;
  }
  if (
    ts.isBinaryExpression(expression) &&
    (expression.operatorToken.kind === ts.SyntaxKind.BarBarToken ||
      expression.operatorToken.kind === ts.SyntaxKind.QuestionQuestionToken ||
      expression.operatorToken.kind === ts.SyntaxKind.AmpersandAmpersandToken)
  ) {
    const branchValues = [
      resolveLiteralStringExpression(
        expression.left,
        sourceFile,
        visitedAliases,
      ),
      resolveLiteralStringExpression(
        expression.right,
        sourceFile,
        visitedAliases,
      ),
    ].flatMap((values) => values ?? []);
    return branchValues.length > 0 ? [...new Set(branchValues)] : undefined;
  }
  return undefined;
}

function findLiteralStringAlias(
  identifier: ts.Identifier,
  sourceFile: ts.SourceFile,
  visitedAliases: Set<string> = new Set(),
): string[] | undefined {
  if (visitedAliases.has(identifier.text)) return undefined;
  const currentVisitedAliases = new Set(visitedAliases).add(identifier.text);
  const usePosition = identifier.getStart(sourceFile);
  const visibleScopes: ts.Node[] = [];

  for (
    let scope: ts.Node | undefined = identifier.parent;
    scope;
    scope = scope.parent
  ) {
    const isVarScope = ts.isSourceFile(scope) || ts.isFunctionLike(scope);
    if (!isLexicalScope(scope) && !isVarScope) continue;
    visibleScopes.push(scope);
    if (isVarScope) {
      const varAlias = findVarStringAliasInScope(
        scope,
        identifier,
        sourceFile,
        currentVisitedAliases,
      );
      if (varAlias) return varAlias;
    }
    let candidate: ts.VariableDeclaration | undefined;

    function visit(node: ts.Node) {
      if (node !== scope && isLexicalScope(node)) return;
      if (
        ts.isVariableDeclaration(node) &&
        ts.isIdentifier(node.name) &&
        node.name.text === identifier.text &&
        node.initializer &&
        resolveLiteralStringExpression(
          node.initializer,
          sourceFile,
          currentVisitedAliases,
        ) &&
        ts.isVariableDeclarationList(node.parent) &&
        ((node.parent.flags & (ts.NodeFlags.Const | ts.NodeFlags.Let)) !== 0 ||
          node.parent.flags === ts.NodeFlags.None) &&
        node.getStart(sourceFile) < usePosition &&
        (!candidate ||
          node.getStart(sourceFile) > candidate.getStart(sourceFile))
      ) {
        candidate = node;
      }
      ts.forEachChild(node, visit);
    }

    visit(scope);
    if (candidate?.initializer) {
      let resolvedValues = resolveLiteralStringExpression(
        candidate.initializer,
        sourceFile,
        currentVisitedAliases,
      );
      let lastWritePosition = candidate.getEnd();

      for (const visibleScope of visibleScopes) {
        function findAssignments(node: ts.Node) {
          if (node !== visibleScope && isLexicalScope(node)) return;
          if (
            ts.isBinaryExpression(node) &&
            node.operatorToken.kind === ts.SyntaxKind.EqualsToken &&
            ts.isIdentifier(node.left) &&
            node.left.text === identifier.text &&
            node.getStart(sourceFile) > lastWritePosition &&
            node.getStart(sourceFile) < usePosition
          ) {
            resolvedValues = resolveLiteralStringExpression(
              node.right,
              sourceFile,
              currentVisitedAliases,
            );
            lastWritePosition = node.getStart(sourceFile);
          }
          ts.forEachChild(node, findAssignments);
        }

        findAssignments(visibleScope);
      }

      return resolvedValues;
    }
  }

  return undefined;
}

function isServerComponentModuleSpecifier(
  value: string,
  sourcePath: string,
): boolean {
  const moduleSpecifier = value
    .replaceAll("\\", "/")
    .replace(/\.(?:ts|tsx|mts|cts|js|jsx|mjs|cjs)$/i, "");
  const resolvedModulePath = moduleSpecifier.startsWith(".")
    ? resolve(dirname(sourcePath), moduleSpecifier)
    : moduleSpecifier === SERVER_COMPONENT_MODULE_ALIAS
      ? resolve("src/lib/supabase/server")
      : undefined;
  return (
    resolvedModulePath?.replaceAll("\\", "/") ===
    resolve("src/lib/supabase/server").replaceAll("\\", "/")
  );
}

function isAllowedDefinitionOrTest(path: string): boolean {
  const normalizedPath = path.replaceAll("\\", "/");
  const serverDefinitionPath = resolve("src/lib/supabase/server.ts").replaceAll(
    "\\",
    "/",
  );
  const sourcePath = resolve(path).replaceAll("\\", "/");
  return (
    sourcePath === serverDefinitionPath ||
    sourcePath ===
      resolve("src/app/workspace/page.tsx").replaceAll("\\", "/") ||
    sourcePath ===
      resolve("src/app/workspace/units/page.tsx").replaceAll("\\", "/") ||
    sourcePath ===
      resolve("src/app/workspace/units/[unitId]/services/page.tsx").replaceAll(
        "\\",
        "/",
      ) ||
    sourcePath ===
      resolve(
        "src/app/workspace/units/[unitId]/categories/page.tsx",
      ).replaceAll("\\", "/") ||
    sourcePath ===
      resolve(
        "src/app/workspace/units/[unitId]/departments/page.tsx",
      ).replaceAll("\\", "/") ||
    sourcePath ===
      resolve(
        "src/app/workspace/units/[unitId]/contact-channels/page.tsx",
      ).replaceAll("\\", "/") ||
    sourcePath ===
      resolve("src/app/workspace/units/[unitId]/reception/page.tsx").replaceAll(
        "\\",
        "/",
      ) ||
    sourcePath ===
      resolve("src/app/workspace/units/[unitId]/requests/page.tsx").replaceAll(
        "\\",
        "/",
      ) ||
    sourcePath ===
      resolve("src/app/workspace/units/[unitId]/referrals/page.tsx").replaceAll(
        "\\",
        "/",
      ) ||
    sourcePath ===
      resolve("src/app/workspace/units/[unitId]/queue/page.tsx").replaceAll(
        "\\",
        "/",
      ) ||
    sourcePath ===
      resolve("src/app/workspace/beneficiaries/page.tsx").replaceAll(
        "\\",
        "/",
      ) ||
    sourcePath === resolve("src/app/mfa/page.tsx").replaceAll("\\", "/") ||
    /\.test\.[cm]?[jt]sx?$/i.test(normalizedPath)
  );
}

function bindingPropertyName(binding: ts.BindingElement): string | undefined {
  const property = binding.propertyName ?? binding.name;
  const name = ts.isComputedPropertyName(property)
    ? property.expression
    : property;
  return ts.isIdentifier(name) ||
    ts.isStringLiteral(name) ||
    ts.isNoSubstitutionTemplateLiteral(name)
    ? name.text
    : undefined;
}

function isReservedClientAssignmentOperator(operator: ts.SyntaxKind): boolean {
  return (
    operator === ts.SyntaxKind.EqualsToken ||
    operator === ts.SyntaxKind.BarBarEqualsToken ||
    operator === ts.SyntaxKind.AmpersandAmpersandEqualsToken ||
    operator === ts.SyntaxKind.QuestionQuestionEqualsToken
  );
}

function isReflectApplyExpression(expression: ts.Expression): boolean {
  const methodName = ts.isPropertyAccessExpression(expression)
    ? expression.name.text
    : ts.isElementAccessExpression(expression) &&
        (ts.isStringLiteral(expression.argumentExpression) ||
          ts.isNoSubstitutionTemplateLiteral(expression.argumentExpression))
      ? expression.argumentExpression.text
      : undefined;
  const receiver = ts.isPropertyAccessExpression(expression)
    ? expression.expression
    : ts.isElementAccessExpression(expression)
      ? expression.expression
      : undefined;
  return (
    methodName === "apply" &&
    receiver !== undefined &&
    ts.isIdentifier(receiver) &&
    receiver.text === "Reflect"
  );
}

function getDynamicImportThenCallbackParameter(
  node: ts.Node,
  sourceFile: ts.SourceFile,
  requireAliases: Set<string>,
): ts.ParameterDeclaration | undefined {
  if (!ts.isCallExpression(node)) return undefined;
  const receiver = ts.isPropertyAccessExpression(node.expression)
    ? node.expression.expression
    : ts.isElementAccessExpression(node.expression) &&
        (ts.isStringLiteral(node.expression.argumentExpression) ||
          ts.isNoSubstitutionTemplateLiteral(
            node.expression.argumentExpression,
          )) &&
        node.expression.argumentExpression.text === "then"
      ? node.expression.expression
      : undefined;
  const methodName = ts.isPropertyAccessExpression(node.expression)
    ? node.expression.name.text
    : ts.isElementAccessExpression(node.expression) &&
        (ts.isStringLiteral(node.expression.argumentExpression) ||
          ts.isNoSubstitutionTemplateLiteral(
            node.expression.argumentExpression,
          ))
      ? node.expression.argumentExpression.text
      : undefined;
  const callback = node.arguments[0];
  if (
    methodName !== "then" ||
    receiver === undefined ||
    !isServerComponentModuleImport(receiver, sourceFile, requireAliases) ||
    !callback ||
    (!ts.isArrowFunction(callback) && !ts.isFunctionExpression(callback))
  ) {
    return undefined;
  }
  return callback.parameters[0];
}

function declaresServerClientAlias(sourceFile: ts.SourceFile): {
  aliases: Set<string>;
  namespaceImports: Set<string>;
  reflectApplyAliases: Set<string>;
  dynamicImportNamespaceParameters: Set<ts.ParameterDeclaration>;
} {
  const aliases = new Set<string>();
  const namespaceImports = new Set<string>();
  const requireAliases = new Set(["require"]);
  const reflectApplyAliases = new Set<string>();
  const dynamicImportNamespaceParameters = new Set<ts.ParameterDeclaration>();

  function visit(node: ts.Node) {
    const dynamicImportParameter = getDynamicImportThenCallbackParameter(
      node,
      sourceFile,
      requireAliases,
    );
    if (
      dynamicImportParameter &&
      ts.isIdentifier(dynamicImportParameter.name)
    ) {
      namespaceImports.add(dynamicImportParameter.name.text);
      dynamicImportNamespaceParameters.add(dynamicImportParameter);
    } else if (
      dynamicImportParameter &&
      ts.isObjectBindingPattern(dynamicImportParameter.name)
    ) {
      const clientBinding = dynamicImportParameter.name.elements.find(
        (binding) =>
          bindingPropertyName(binding) === SERVER_COMPONENT_CLIENT &&
          ts.isIdentifier(binding.name),
      );
      if (clientBinding && ts.isIdentifier(clientBinding.name)) {
        aliases.add(clientBinding.name.text);
        dynamicImportNamespaceParameters.add(dynamicImportParameter);
      }
    }
    if (
      ts.isImportDeclaration(node) &&
      ts.isStringLiteral(node.moduleSpecifier) &&
      isServerComponentModuleSpecifier(
        node.moduleSpecifier.text,
        sourceFile.fileName,
      ) &&
      node.importClause?.namedBindings
    ) {
      const bindings = node.importClause.namedBindings;
      if (ts.isNamedImports(bindings)) {
        for (const binding of bindings.elements) {
          const exportedName = binding.propertyName?.text ?? binding.name.text;
          if (exportedName === SERVER_COMPONENT_CLIENT) {
            aliases.add(binding.name.text);
          }
        }
      } else if (ts.isNamespaceImport(bindings)) {
        namespaceImports.add(bindings.name.text);
      }
    }
    ts.forEachChild(node, visit);
  }

  visit(sourceFile);

  let addedAlias = true;
  while (addedAlias) {
    addedAlias = false;
    function collectVariableAliases(node: ts.Node) {
      if (
        ts.isBinaryExpression(node) &&
        isReservedClientAssignmentOperator(node.operatorToken.kind) &&
        ts.isIdentifier(node.left) &&
        (isServerClientExpression(node.right, aliases, namespaceImports) ||
          isServerClientDynamicImportAccess(node.right, sourceFile) ||
          isServerClientBoundExpression(
            node.right,
            aliases,
            namespaceImports,
            sourceFile,
          )) &&
        !aliases.has(node.left.text)
      ) {
        aliases.add(node.left.text);
        addedAlias = true;
      } else if (
        ts.isBinaryExpression(node) &&
        node.operatorToken.kind === ts.SyntaxKind.EqualsToken &&
        ts.isIdentifier(node.left) &&
        isReflectApplyExpression(node.right) &&
        !reflectApplyAliases.has(node.left.text)
      ) {
        reflectApplyAliases.add(node.left.text);
        addedAlias = true;
      } else if (
        ts.isBinaryExpression(node) &&
        node.operatorToken.kind === ts.SyntaxKind.EqualsToken &&
        ts.isObjectLiteralExpression(node.left) &&
        ((ts.isIdentifier(node.right) &&
          namespaceImports.has(node.right.text)) ||
          isServerComponentModuleImport(node.right, sourceFile, requireAliases))
      ) {
        for (const property of node.left.properties) {
          const propertyKey = ts.isPropertyAssignment(property)
            ? ts.isComputedPropertyName(property.name)
              ? property.name.expression
              : property.name
            : undefined;
          if (
            ts.isPropertyAssignment(property) &&
            ts.isIdentifier(property.initializer) &&
            propertyKey &&
            (ts.isIdentifier(propertyKey) ||
              ts.isStringLiteral(propertyKey) ||
              ts.isNoSubstitutionTemplateLiteral(propertyKey)) &&
            propertyKey.text === SERVER_COMPONENT_CLIENT &&
            !aliases.has(property.initializer.text)
          ) {
            aliases.add(property.initializer.text);
            addedAlias = true;
          }
          if (
            ts.isShorthandPropertyAssignment(property) &&
            property.name.text === SERVER_COMPONENT_CLIENT &&
            !aliases.has(property.name.text)
          ) {
            aliases.add(property.name.text);
            addedAlias = true;
          }
        }
      } else if (ts.isVariableDeclaration(node) && node.initializer) {
        if (
          ts.isObjectBindingPattern(node.name) &&
          ts.isIdentifier(node.initializer) &&
          node.initializer.text === "Reflect"
        ) {
          for (const binding of node.name.elements) {
            if (
              bindingPropertyName(binding) === "apply" &&
              ts.isIdentifier(binding.name) &&
              !reflectApplyAliases.has(binding.name.text)
            ) {
              reflectApplyAliases.add(binding.name.text);
              addedAlias = true;
            }
          }
        } else if (
          ts.isIdentifier(node.name) &&
          isReflectApplyExpression(node.initializer) &&
          !reflectApplyAliases.has(node.name.text)
        ) {
          reflectApplyAliases.add(node.name.text);
          addedAlias = true;
        } else if (
          ts.isIdentifier(node.name) &&
          ts.isIdentifier(node.initializer) &&
          requireAliases.has(node.initializer.text) &&
          !requireAliases.has(node.name.text)
        ) {
          requireAliases.add(node.name.text);
          addedAlias = true;
        } else if (
          ts.isIdentifier(node.name) &&
          (isServerClientExpression(
            node.initializer,
            aliases,
            namespaceImports,
          ) ||
            isServerClientDynamicImportAccess(node.initializer, sourceFile) ||
            isServerClientBoundExpression(
              node.initializer,
              aliases,
              namespaceImports,
              sourceFile,
            )) &&
          !aliases.has(node.name.text)
        ) {
          aliases.add(node.name.text);
          addedAlias = true;
        } else if (
          ts.isIdentifier(node.name) &&
          isServerComponentModuleImport(
            node.initializer,
            sourceFile,
            requireAliases,
          )
        ) {
          namespaceImports.add(node.name.text);
        } else if (
          ts.isObjectBindingPattern(node.name) &&
          ts.isIdentifier(node.initializer) &&
          namespaceImports.has(node.initializer.text)
        ) {
          for (const binding of node.name.elements) {
            if (
              bindingPropertyName(binding) === SERVER_COMPONENT_CLIENT &&
              ts.isIdentifier(binding.name) &&
              !aliases.has(binding.name.text)
            ) {
              aliases.add(binding.name.text);
              addedAlias = true;
            }
          }
        } else if (
          ts.isObjectBindingPattern(node.name) &&
          isServerComponentModuleImport(
            node.initializer,
            sourceFile,
            requireAliases,
          )
        ) {
          for (const binding of node.name.elements) {
            if (
              bindingPropertyName(binding) === SERVER_COMPONENT_CLIENT &&
              ts.isIdentifier(binding.name) &&
              !aliases.has(binding.name.text)
            ) {
              aliases.add(binding.name.text);
              addedAlias = true;
            }
          }
        }
      }
      ts.forEachChild(node, collectVariableAliases);
    }
    collectVariableAliases(sourceFile);
  }

  return {
    aliases,
    namespaceImports,
    reflectApplyAliases,
    dynamicImportNamespaceParameters,
  };
}

function bindingContainsName(
  bindingName: ts.BindingName,
  name: string,
): boolean {
  if (ts.isIdentifier(bindingName)) return bindingName.text === name;
  return bindingName.elements.some(
    (element) =>
      !ts.isOmittedExpression(element) &&
      bindingContainsName(element.name, name),
  );
}

function hasShadowedReservedParameter(
  node: ts.Node,
  aliases: Set<string>,
  namespaceImports: Set<string>,
  reflectApplyAliases: Set<string>,
  dynamicImportNamespaceParameters: Set<ts.ParameterDeclaration>,
): boolean {
  const reservedNames = new Set([
    ...aliases,
    ...namespaceImports,
    ...reflectApplyAliases,
  ]);
  const referencedNames = new Set<string>();

  function collectIdentifiers(current: ts.Node) {
    const parent = current.parent;
    const isPropertyNameOnly =
      (ts.isPropertyAccessExpression(parent) && parent.name === current) ||
      ((ts.isPropertyAssignment(parent) ||
        ts.isMethodDeclaration(parent) ||
        ts.isMethodSignature(parent) ||
        ts.isPropertySignature(parent) ||
        ts.isPropertyDeclaration(parent)) &&
        parent.name === current);
    if (
      ts.isIdentifier(current) &&
      reservedNames.has(current.text) &&
      !isPropertyNameOnly
    ) {
      referencedNames.add(current.text);
    }
    ts.forEachChild(current, collectIdentifiers);
  }

  collectIdentifiers(node);

  function nearestLexicalVariableDeclaration(
    identifier: ts.Identifier,
  ): ts.VariableDeclaration | null | undefined {
    for (
      let scope: ts.Node | undefined = identifier.parent;
      scope;
      scope = scope.parent
    ) {
      if (!isLexicalScope(scope) && !ts.isFunctionLike(scope)) continue;
      if (
        ts.isFunctionLike(scope) &&
        scope.parameters.some((parameter) =>
          bindingContainsName(parameter.name, identifier.text),
        )
      ) {
        return null;
      }
      let declaration: ts.VariableDeclaration | undefined;

      function findDeclaration(current: ts.Node) {
        if (
          current !== scope &&
          (isLexicalScope(current) || ts.isFunctionLike(current))
        ) {
          return;
        }
        if (
          ts.isVariableDeclaration(current) &&
          ts.isIdentifier(current.name) &&
          current.name.text === identifier.text
        ) {
          declaration = current;
        }
        ts.forEachChild(current, findDeclaration);
      }

      findDeclaration(scope);
      if (declaration) return declaration;
    }
    return undefined;
  }

  function hasReservedAssignmentAfter(
    declaration: ts.VariableDeclaration,
  ): boolean {
    const sourceFile = node.getSourceFile();
    const usePosition = node.getStart(sourceFile);
    const declarationPosition = declaration.getEnd();
    let hasReservedWrite = false;

    function findWrites(current: ts.Node) {
      if (
        ts.isBinaryExpression(current) &&
        isReservedClientAssignmentOperator(current.operatorToken.kind) &&
        ts.isIdentifier(current.left) &&
        current.left.text ===
          (ts.isIdentifier(declaration.name) ? declaration.name.text : "") &&
        current.getStart(sourceFile) > declarationPosition &&
        current.getStart(sourceFile) < usePosition &&
        nearestLexicalVariableDeclaration(current.left) === declaration &&
        (isServerClientExpression(current.right, aliases, namespaceImports) ||
          isServerClientDynamicImportAccess(current.right, sourceFile) ||
          isServerClientBoundExpression(
            current.right,
            aliases,
            namespaceImports,
            sourceFile,
          ))
      ) {
        hasReservedWrite = true;
      }
      ts.forEachChild(current, findWrites);
    }

    findWrites(sourceFile);
    return hasReservedWrite;
  }

  for (
    let scope: ts.Node | undefined = node.parent;
    scope;
    scope = scope.parent
  ) {
    if (
      ts.isFunctionLike(scope) &&
      scope.parameters.some(
        (parameter) =>
          !dynamicImportNamespaceParameters.has(parameter) &&
          [...referencedNames].some((name) =>
            bindingContainsName(parameter.name, name),
          ),
      )
    ) {
      return true;
    }
    if (!isLexicalScope(scope) || ts.isSourceFile(scope)) continue;
    let shadowedVariable = false;
    const sourceFile = node.getSourceFile();
    function findShadowedVariable(current: ts.Node) {
      if (
        current !== scope &&
        (isLexicalScope(current) || ts.isFunctionLike(current))
      ) {
        return;
      }
      if (
        ts.isVariableDeclaration(current) &&
        ts.isIdentifier(current.name) &&
        referencedNames.has(current.name.text) &&
        !(
          current.initializer &&
          (isServerClientExpression(
            current.initializer,
            aliases,
            namespaceImports,
          ) ||
            isServerClientDynamicImportAccess(
              current.initializer,
              sourceFile,
            ) ||
            isServerClientBoundExpression(
              current.initializer,
              aliases,
              namespaceImports,
              sourceFile,
            ))
        ) &&
        !hasReservedAssignmentAfter(current)
      ) {
        shadowedVariable = true;
      }
      ts.forEachChild(current, findShadowedVariable);
    }
    findShadowedVariable(scope);
    if (shadowedVariable) return true;
  }
  return false;
}

function callsServerComponentClient(sourceFile: ts.SourceFile): boolean {
  const {
    aliases,
    namespaceImports,
    reflectApplyAliases,
    dynamicImportNamespaceParameters,
  } = declaresServerClientAlias(sourceFile);
  let found = false;

  function containsServerClientReference(expression: ts.Expression): boolean {
    let containsReference = false;

    function visitReference(node: ts.Node, isRoot = false) {
      if (containsReference) return;
      if (!isRoot && ts.isCallExpression(node)) return;
      if (
        ts.isExpression(node) &&
        (isServerClientReference(node, aliases, namespaceImports, sourceFile) ||
          isServerClientBoundExpression(
            node,
            aliases,
            namespaceImports,
            sourceFile,
          ))
      ) {
        containsReference = true;
        return;
      }
      ts.forEachChild(node, (child) => visitReference(child));
    }

    visitReference(expression, true);
    return containsReference;
  }

  function visit(node: ts.Node) {
    if (!ts.isCallExpression(node)) {
      ts.forEachChild(node, visit);
      return;
    }

    const dynamicImportThenCallback = getDynamicImportThenCallbackParameter(
      node,
      sourceFile,
      new Set(["require"]),
    )?.parent;
    const hasServerClientReference =
      isServerClientInvocation(
        node.expression,
        aliases,
        namespaceImports,
        sourceFile,
      ) ||
      isServerClientBoundExpression(
        node.expression,
        aliases,
        namespaceImports,
        sourceFile,
      ) ||
      isServerClientDynamicImportAccess(node.expression, sourceFile) ||
      isReflectApplyInvocation(
        node,
        aliases,
        namespaceImports,
        reflectApplyAliases,
        sourceFile,
      ) ||
      node.arguments.some(
        (argument) =>
          argument !== dynamicImportThenCallback &&
          containsServerClientReference(argument),
      );

    if (
      hasServerClientReference &&
      !hasShadowedReservedParameter(
        node,
        aliases,
        namespaceImports,
        reflectApplyAliases,
        dynamicImportNamespaceParameters,
      )
    ) {
      found = true;
      return;
    }
    ts.forEachChild(node, visit);
  }

  visit(sourceFile);
  return found;
}

export function findPrematureServerComponentClientCallSites(
  files: readonly TypeScriptSource[],
): string[] {
  return files
    .filter(({ path }) => !isAllowedDefinitionOrTest(path))
    .filter(({ path, source }) => {
      const scriptKind = path.endsWith(".tsx")
        ? ts.ScriptKind.TSX
        : ts.ScriptKind.TS;
      const sourceFile = ts.createSourceFile(
        path,
        source,
        ts.ScriptTarget.Latest,
        true,
        scriptKind,
      );
      return callsServerComponentClient(sourceFile);
    })
    .map(({ path }) => path);
}
