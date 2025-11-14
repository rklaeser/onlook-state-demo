import { makeAutoObservable } from 'mobx';
import type { Action } from './types';
import { createInverseAction } from './types';

/**
 * History manager for undo/redo functionality
 */
export class HistoryManager {
  private undoStack: Action[] = [];
  private redoStack: Action[] = [];
  private maxStackSize = 50;

  constructor() {
    makeAutoObservable(this);
  }

  /**
   * Push an action onto the undo stack
   */
  push(action: Action): void {
    this.undoStack.push(action);

    // Clear redo stack when new action is performed
    this.redoStack = [];

    // Limit stack size
    if (this.undoStack.length > this.maxStackSize) {
      this.undoStack.shift();
    }
  }

  /**
   * Get the last action for undo (without removing it)
   */
  peekUndo(): Action | null {
    return this.undoStack[this.undoStack.length - 1] ?? null;
  }

  /**
   * Pop an action from the undo stack
   */
  popUndo(): Action | null {
    const action = this.undoStack.pop();
    if (action) {
      this.redoStack.push(action);
      return createInverseAction(action);
    }
    return null;
  }

  /**
   * Pop an action from the redo stack
   */
  popRedo(): Action | null {
    const action = this.redoStack.pop();
    if (action) {
      this.undoStack.push(action);
      return action;
    }
    return null;
  }

  /**
   * Check if undo is available
   */
  get canUndo(): boolean {
    return this.undoStack.length > 0;
  }

  /**
   * Check if redo is available
   */
  get canRedo(): boolean {
    return this.redoStack.length > 0;
  }

  /**
   * Clear all history
   */
  clear(): void {
    this.undoStack = [];
    this.redoStack = [];
  }

  /**
   * Get undo stack size
   */
  get undoCount(): number {
    return this.undoStack.length;
  }

  /**
   * Get redo stack size
   */
  get redoCount(): number {
    return this.redoStack.length;
  }

  /**
   * Get all actions in undo stack (for debugging)
   */
  getUndoStack(): Action[] {
    return [...this.undoStack];
  }

  /**
   * Get all actions in redo stack (for debugging)
   */
  getRedoStack(): Action[] {
    return [...this.redoStack];
  }
}
