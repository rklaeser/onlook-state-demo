import * as t from '@babel/types';
import traverse from '@babel/traverse';

/**
 * Generates a unique OID (Onlook ID)
 */
export function generateOid(): string {
  return `oid-${Math.random().toString(36).substring(2, 11)}`;
}

/**
 * Checks if a JSX element already has an OID attribute
 */
function getExistingOid(attributes: Array<t.JSXAttribute | t.JSXSpreadAttribute>): string | null {
  for (const attr of attributes) {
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
 * Creates a JSX attribute for the OID
 */
function createOidAttribute(oid: string): t.JSXAttribute {
  return t.jsxAttribute(
    t.jsxIdentifier('data-oid'),
    t.stringLiteral(oid)
  );
}

/**
 * Checks if the JSX element is a React fragment
 */
function isReactFragment(node: t.JSXOpeningElement): boolean {
  if (t.isJSXIdentifier(node.name)) {
    return node.name.name === 'Fragment';
  }
  if (t.isJSXMemberExpression(node.name)) {
    return t.isJSXIdentifier(node.name.property) &&
           node.name.property.name === 'Fragment';
  }
  return false;
}

export interface OidMap {
  [oid: string]: {
    componentName: string;
    startLine: number;
    endLine: number;
  };
}

/**
 * Injects OIDs into a Babel AST
 * Returns a map of OID -> metadata
 */
export function injectOids(
  ast: t.File,
  componentName: string
): OidMap {
  const oidMap: OidMap = {};
  const existingOids = new Set<string>();

  // First pass: collect existing OIDs
  traverse(ast, {
    JSXOpeningElement(path) {
      if (isReactFragment(path.node)) return;

      const existingOid = getExistingOid(path.node.attributes);
      if (existingOid) {
        existingOids.add(existingOid);
      }
    }
  });

  // Second pass: inject new OIDs where missing
  traverse(ast, {
    JSXOpeningElement(path) {
      // Skip fragments
      if (isReactFragment(path.node)) return;

      const { attributes } = path.node;
      let oid = getExistingOid(attributes);

      if (!oid) {
        // Generate unique OID
        do {
          oid = generateOid();
        } while (existingOids.has(oid));

        existingOids.add(oid);

        // Add OID attribute
        const oidAttr = createOidAttribute(oid);
        attributes.push(oidAttr);
      }

      // Store metadata
      const loc = path.node.loc;
      if (loc && oid) {
        oidMap[oid] = {
          componentName,
          startLine: loc.start.line,
          endLine: loc.end.line,
        };
      }
    }
  });

  return oidMap;
}
