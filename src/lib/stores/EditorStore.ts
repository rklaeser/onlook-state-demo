import { makeAutoObservable } from 'mobx';

export interface SelectedElement {
  oid: string;
  domElement?: HTMLElement;
  computedStyles: Record<string, string>;
  tagName: string;
  rect?: {
    top: number;
    left: number;
    width: number;
    height: number;
  };
}

/**
 * Editor state management
 * Tracks selected elements and provides methods to interact with them
 * Supports both direct DOM access and cross-frame (iframe) communication
 */
export class EditorStore {
  selectedElement: SelectedElement | null = null;
  private iframeSender: ((message: any) => void) | null = null;

  constructor() {
    makeAutoObservable(this);
  }

  /**
   * Set the iframe message sender
   */
  setIframeSender(sender: (message: any) => void): void {
    this.iframeSender = sender;
  }

  /**
   * Select an element by OID (legacy - direct DOM access)
   */
  selectElement(oid: string, domElement: HTMLElement): void {
    const computedStyles = window.getComputedStyle(domElement);

    this.selectedElement = {
      oid,
      domElement,
      computedStyles: Object.fromEntries(
        Array.from(computedStyles).map(key => [key, computedStyles.getPropertyValue(key)])
      ),
      tagName: domElement.tagName.toLowerCase(),
      rect: domElement.getBoundingClientRect(),
    };

    // Add visual selection indicator
    this.updateSelectionOutline();
  }

  /**
   * Select an element from iframe message
   */
  selectElementFromIframe(payload: {
    oid: string;
    tagName: string;
    rect: { top: number; left: number; width: number; height: number };
    computedStyles: Record<string, string>;
  }): void {
    this.selectedElement = {
      oid: payload.oid,
      tagName: payload.tagName,
      rect: payload.rect,
      computedStyles: payload.computedStyles,
    };
  }

  /**
   * Clear selection
   */
  clearSelection(): void {
    // Remove outline from previously selected element (if direct DOM access)
    if (this.selectedElement?.domElement) {
      this.selectedElement.domElement.classList.remove('selected-element');
    }
    this.selectedElement = null;
  }

  /**
   * Update the visual selection outline
   */
  private updateSelectionOutline(): void {
    // Remove outline from all elements
    document.querySelectorAll('.selected-element').forEach((el) => {
      el.classList.remove('selected-element');
    });

    // Add outline to selected element (only for direct DOM access)
    if (this.selectedElement?.domElement) {
      this.selectedElement.domElement.classList.add('selected-element');
    }
  }

  /**
   * Send style update to iframe
   */
  sendStyleUpdate(oid: string, styles: Record<string, string>): void {
    if (this.iframeSender) {
      this.iframeSender({
        type: 'UPDATE_STYLE',
        payload: { oid, styles },
      });
    }
  }

  /**
   * Get a specific style value from the selected element
   */
  getStyle(property: string): string {
    if (!this.selectedElement) return '';
    return this.selectedElement.computedStyles[property] || '';
  }

  /**
   * Check if an element is selected
   */
  get hasSelection(): boolean {
    return this.selectedElement !== null;
  }

  /**
   * Get selected element's OID
   */
  get selectedOid(): string | null {
    return this.selectedElement?.oid ?? null;
  }
}
