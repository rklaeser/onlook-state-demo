/**
 * CSS Stylesheet Manager (inspired by Onlook's CSSManager)
 * Manages visual style changes via a dedicated stylesheet instead of inline styles
 */
export class StylesheetManager {
  private static instance: StylesheetManager;
  private readonly STYLESHEET_ID = 'demo-stylesheet';

  private constructor() {
    this.initialize();
  }

  static getInstance(): StylesheetManager {
    if (!StylesheetManager.instance) {
      StylesheetManager.instance = new StylesheetManager();
    }
    return StylesheetManager.instance;
  }

  /**
   * Initialize the stylesheet
   */
  private initialize(): void {
    if (typeof window === 'undefined') return;

    let styleElement = document.getElementById(this.STYLESHEET_ID) as HTMLStyleElement;
    if (!styleElement) {
      styleElement = document.createElement('style');
      styleElement.id = this.STYLESHEET_ID;
      document.head.appendChild(styleElement);
    }
  }

  /**
   * Get the stylesheet element
   */
  private getStylesheet(): HTMLStyleElement {
    let styleElement = document.getElementById(this.STYLESHEET_ID) as HTMLStyleElement;
    if (!styleElement) {
      this.initialize();
      styleElement = document.getElementById(this.STYLESHEET_ID) as HTMLStyleElement;
    }
    return styleElement;
  }

  /**
   * Update styles for a specific OID
   */
  updateStyle(oid: string, styles: Record<string, string>): void {
    const stylesheet = this.getStylesheet();
    const selector = `[data-oid="${oid}"]`;

    // Build CSS rule
    const cssProperties = Object.entries(styles)
      .map(([property, value]) => {
        // Convert camelCase to kebab-case
        const kebabProperty = property.replace(/[A-Z]/g, (m) => `-${m.toLowerCase()}`);
        return `  ${kebabProperty}: ${value};`;
      })
      .join('\n');

    const cssRule = `${selector} {\n${cssProperties}\n}`;

    // Get existing rules
    const existingRules = this.parseRules(stylesheet.textContent || '');

    // Update or add rule for this selector
    existingRules.set(selector, cssRule);

    // Rebuild stylesheet
    stylesheet.textContent = Array.from(existingRules.values()).join('\n\n');

    console.log(`📝 Updated stylesheet for ${oid}:`, cssRule);
  }

  /**
   * Parse existing CSS rules into a Map
   */
  private parseRules(css: string): Map<string, string> {
    const rules = new Map<string, string>();

    // Simple regex to extract CSS rules (selector { ... })
    const ruleRegex = /([^\{]+)\{[^\}]*\}/g;
    let match;

    while ((match = ruleRegex.exec(css)) !== null) {
      const fullRule = match[0];
      const selector = match[1].trim();
      rules.set(selector, fullRule);
    }

    return rules;
  }

  /**
   * Clear styles for a specific OID
   */
  clearStyle(oid: string): void {
    const stylesheet = this.getStylesheet();
    const selector = `[data-oid="${oid}"]`;

    const existingRules = this.parseRules(stylesheet.textContent || '');
    existingRules.delete(selector);

    stylesheet.textContent = Array.from(existingRules.values()).join('\n\n');
  }

  /**
   * Clear all styles
   */
  clearAll(): void {
    const stylesheet = this.getStylesheet();
    stylesheet.textContent = '';
    console.log('🧹 Cleared all stylesheet styles');
  }

  /**
   * Get all current rules (for debugging)
   */
  getDebugInfo(): string {
    const stylesheet = this.getStylesheet();
    return stylesheet.textContent || '';
  }
}

// Export singleton instance
export const stylesheetManager = StylesheetManager.getInstance();
