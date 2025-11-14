import traverse from '@babel/traverse';
import * as t from '@babel/types';
import { cssToTailwindClasses, mergeTailwindClasses } from './tailwind-helper';

export interface StyleChange {
  property: string;
  value: string;
}

export interface TransformRequest {
  oid: string;
  styles?: StyleChange[];
  className?: string;
  textContent?: string;
}

/**
 * Get OID from a JSX opening element
 */
function getOidFromElement(element: t.JSXOpeningElement): string | null {
  for (const attr of element.attributes) {
    if (
      t.isJSXAttribute(attr) &&
      t.isJSXIdentifier(attr.name) &&
      attr.name.name === 'data-oid' &&
      t.isStringLiteral(attr.value)
    ) {
      return attr.value.value;
    }
  }
  return null;
}

/**
 * Update className attribute on a JSX element
 */
function updateClassName(element: t.JSXOpeningElement, className: string): void {
  // Find existing className attribute
  const classNameAttr = element.attributes.find(
    (attr) =>
      t.isJSXAttribute(attr) &&
      t.isJSXIdentifier(attr.name) &&
      attr.name.name === 'className'
  ) as t.JSXAttribute | undefined;

  if (classNameAttr) {
    // Update existing className
    classNameAttr.value = t.stringLiteral(className);
  } else {
    // Add new className attribute
    element.attributes.push(
      t.jsxAttribute(t.jsxIdentifier('className'), t.stringLiteral(className))
    );
  }
}

/**
 * Update style attribute on a JSX element
 */
function updateStyle(element: t.JSXOpeningElement, styles: StyleChange[]): void {
  // Find existing style attribute
  let styleAttr = element.attributes.find(
    (attr) =>
      t.isJSXAttribute(attr) &&
      t.isJSXIdentifier(attr.name) &&
      attr.name.name === 'style'
  ) as t.JSXAttribute | undefined;

  // Build style object
  const properties: t.ObjectProperty[] = [];

  // If there's an existing style object, preserve it
  if (styleAttr && t.isJSXExpressionContainer(styleAttr.value)) {
    const expr = styleAttr.value.expression;
    if (t.isObjectExpression(expr)) {
      // Keep existing properties that aren't being updated
      const updatingProps = new Set(styles.map((s) => s.property));
      for (const prop of expr.properties) {
        if (
          t.isObjectProperty(prop) &&
          t.isIdentifier(prop.key) &&
          !updatingProps.has(prop.key.name)
        ) {
          properties.push(prop);
        }
      }
    }
  }

  // Add new/updated styles
  for (const { property, value } of styles) {
    properties.push(
      t.objectProperty(t.identifier(property), t.stringLiteral(value))
    );
  }

  // Create new style attribute
  const newStyleAttr = t.jsxAttribute(
    t.jsxIdentifier('style'),
    t.jsxExpressionContainer(t.objectExpression(properties))
  );

  if (styleAttr) {
    // Replace existing
    const index = element.attributes.indexOf(styleAttr);
    element.attributes[index] = newStyleAttr;
  } else {
    // Add new
    element.attributes.push(newStyleAttr);
  }
}

/**
 * Update text content of a JSX element
 */
function updateTextContent(element: t.JSXElement, text: string): void {
  element.children = [t.jsxText(text)];
}

/**
 * Transform AST based on a list of transformation requests
 */
export function transformAst(
  ast: t.File,
  requests: TransformRequest[]
): void {
  // Build a map for faster lookup
  const requestMap = new Map<string, TransformRequest>();
  for (const req of requests) {
    requestMap.set(req.oid, req);
  }

  traverse(ast, {
    JSXElement(path) {
      const oid = getOidFromElement(path.node.openingElement);
      if (!oid) return;

      const request = requestMap.get(oid);
      if (!request) return;

      // Convert styles to Tailwind classes
      if (request.styles && request.styles.length > 0) {
        const tailwindClasses = cssToTailwindClasses(request.styles);

        // Get existing className
        const existingClassNameAttr = path.node.openingElement.attributes.find(
          (attr) =>
            t.isJSXAttribute(attr) &&
            t.isJSXIdentifier(attr.name) &&
            attr.name.name === 'className'
        ) as t.JSXAttribute | undefined;

        const existingClasses = existingClassNameAttr && t.isStringLiteral(existingClassNameAttr.value)
          ? existingClassNameAttr.value.value
          : '';

        // Merge Tailwind classes (intelligently replaces conflicts)
        const mergedClasses = mergeTailwindClasses(existingClasses, tailwindClasses);
        updateClassName(path.node.openingElement, mergedClasses);
      }

      // Update className directly (if provided)
      if (request.className !== undefined) {
        updateClassName(path.node.openingElement, request.className);
      }

      // Update text content
      if (request.textContent !== undefined) {
        updateTextContent(path.node, request.textContent);
      }
    },
  });
}
