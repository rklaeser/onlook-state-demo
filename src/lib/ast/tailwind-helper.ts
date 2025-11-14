import { CssToTailwindTranslator } from '../tailwind-converter';
import { twMerge } from 'tailwind-merge';

/**
 * Convert CSS property changes to Tailwind classes
 */
export function cssToTailwindClasses(
  styles: Array<{ property: string; value: string }>
): string {
  // Build CSS rule string
  const cssProperties = styles
    .map(({ property, value }) => {
      // Convert camelCase to kebab-case
      const kebabProperty = property.replace(/([A-Z])/g, '-$1').toLowerCase();
      return `${kebabProperty}: ${value.trim()};`;
    })
    .join(' ');

  const cssRule = `.element { ${cssProperties} }`;

  // Use Onlook's converter
  const result = CssToTailwindTranslator(cssRule);

  if (result.code === 'OK') {
    return result.data.map((r) => r.resultVal).join(' ');
  }

  console.warn('Failed to convert CSS to Tailwind:', cssRule);
  return '';
}

/**
 * Merge new Tailwind classes with existing className, intelligently replacing conflicts
 */
export function mergeTailwindClasses(
  existingClasses: string,
  newClasses: string
): string {
  return twMerge(existingClasses, newClasses);
}
