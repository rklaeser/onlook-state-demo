import { parse as babelParse } from '@babel/parser';
import * as t from '@babel/types';

/**
 * Parse TypeScript/JSX code into a Babel AST
 */
export function parseCode(code: string): t.File {
  return babelParse(code, {
    sourceType: 'module',
    plugins: [
      'typescript',
      'jsx',
      'decorators-legacy',
    ],
  });
}

/**
 * Extract the component name from a file's AST
 */
export function extractComponentName(ast: t.File): string | null {
  for (const node of ast.program.body) {
    // Look for default export function/const
    if (t.isExportDefaultDeclaration(node)) {
      if (t.isFunctionDeclaration(node.declaration) && node.declaration.id) {
        return node.declaration.id.name;
      }
      if (t.isIdentifier(node.declaration)) {
        return node.declaration.name;
      }
    }

    // Look for named export function
    if (t.isExportNamedDeclaration(node)) {
      if (t.isFunctionDeclaration(node.declaration) && node.declaration.id) {
        return node.declaration.id.name;
      }
      if (
        t.isVariableDeclaration(node.declaration) &&
        node.declaration.declarations.length > 0
      ) {
        const decl = node.declaration.declarations[0];
        if (t.isIdentifier(decl.id)) {
          return decl.id.name;
        }
      }
    }

    // Look for function declaration
    if (t.isFunctionDeclaration(node) && node.id) {
      return node.id.name;
    }

    // Look for const/let Component = ...
    if (t.isVariableDeclaration(node)) {
      const decl = node.declarations[0];
      if (
        decl &&
        t.isIdentifier(decl.id) &&
        /^[A-Z]/.test(decl.id.name) // Component names start with uppercase
      ) {
        return decl.id.name;
      }
    }
  }

  return null;
}
