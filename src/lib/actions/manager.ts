import { makeAutoObservable } from 'mobx';
import type { Action } from './types';
import { HistoryManager } from './history';
import type { CodeStore } from '../stores/CodeStore';
import type { EditorStore } from '../stores/EditorStore';
import type { TransformRequest, StyleChange } from '../ast';
import { stylesheetManager } from '../style-manager';

/**
 * Action manager
 * Coordinates action execution, history management, and code updates
 * Supports both direct DOM manipulation and cross-frame (iframe) communication
 */
export class ActionManager {
  history: HistoryManager;
  private codeStore: CodeStore;
  private editorStore: EditorStore;

  constructor(codeStore: CodeStore, editorStore: EditorStore) {
    this.codeStore = codeStore;
    this.editorStore = editorStore;
    this.history = new HistoryManager();
    makeAutoObservable(this);
  }

  /**
   * Execute an action
   */
  async execute(action: Action): Promise<void> {
    // Add to history
    this.history.push(action);

    // Apply to code
    await this.applyAction(action);
  }

  /**
   * Undo the last action
   */
  async undo(): Promise<void> {
    const inverseAction = this.history.popUndo();
    if (inverseAction) {
      await this.applyAction(inverseAction);
    }
  }

  /**
   * Redo the last undone action
   */
  async redo(): Promise<void> {
    const action = this.history.popRedo();
    if (action) {
      await this.applyAction(action);
    }
  }

  /**
   * Apply an action to the code store and DOM
   */
  private async applyAction(action: Action): Promise<void> {
    // Apply to DOM immediately for visual feedback
    this.applyToDom(action);

    // Apply to code store for code generation
    const request = this.actionToTransformRequest(action);
    if (request) {
      await this.codeStore.applyTransforms([request]);
    }
  }

  /**
   * Apply action directly to DOM for immediate visual feedback
   * Supports both direct DOM manipulation and iframe communication
   */
  private applyToDom(action: Action): void {
    switch (action.type) {
      case 'update-style':
        // Build styles object
        const styles: Record<string, string> = {};
        for (const update of action.updates) {
          styles[update.property] = update.value;
        }

        // Send to iframe via EditorStore
        this.editorStore.sendStyleUpdate(action.oid, styles);

        // Also try direct DOM update as fallback (for direct rendering mode)
        const element = document.querySelector(`[data-oid="${action.oid}"]`) as HTMLElement;
        if (element) {
          stylesheetManager.updateStyle(action.oid, styles);
        }
        break;

      case 'update-text':
        // For text updates, we'd need to implement iframe support
        // For now, try direct DOM update
        const textElement = document.querySelector(`[data-oid="${action.oid}"]`) as HTMLElement;
        if (textElement) {
          textElement.textContent = action.newText;
        }
        break;

      case 'update-class':
        // For class updates, we'd need to implement iframe support
        // For now, try direct DOM update
        const classElement = document.querySelector(`[data-oid="${action.oid}"]`) as HTMLElement;
        if (classElement) {
          classElement.className = action.newClassName;
        }
        break;
    }
  }

  /**
   * Convert an action to a transform request
   */
  private actionToTransformRequest(action: Action): TransformRequest | null {
    switch (action.type) {
      case 'update-style':
        const styles: StyleChange[] = action.updates.map((u) => ({
          property: u.property,
          value: u.value,
        }));
        return {
          oid: action.oid,
          styles,
        };

      case 'update-text':
        return {
          oid: action.oid,
          textContent: action.newText,
        };

      case 'update-class':
        return {
          oid: action.oid,
          className: action.newClassName,
        };

      default:
        return null;
    }
  }

  /**
   * Clear all history
   */
  clearHistory(): void {
    this.history.clear();
  }

  /**
   * Check if undo is available
   */
  get canUndo(): boolean {
    return this.history.canUndo;
  }

  /**
   * Check if redo is available
   */
  get canRedo(): boolean {
    return this.history.canRedo;
  }
}
