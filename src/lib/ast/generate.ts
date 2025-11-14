import generate from '@babel/generator';
import * as t from '@babel/types';

/**
 * Generate code from a Babel AST
 */
export function generateCode(ast: t.File): string {
  const result = generate(ast, {
    retainLines: false,
    compact: false,
    concise: false,
    jsescOption: {
      minimal: true,
      quotes: 'single',
    },
  });

  return result.code;
}

/**
 * Extract a code snippet for a specific line range
 */
export function extractCodeSnippet(code: string, startLine: number, endLine: number): string {
  const lines = code.split('\n');
  return lines.slice(startLine - 1, endLine).join('\n');
}
