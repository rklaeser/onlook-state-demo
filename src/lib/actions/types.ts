export type ActionType = 'update-style' | 'update-text' | 'update-class';

export interface BaseAction {
  type: ActionType;
  timestamp: number;
}

export interface StyleUpdate {
  property: string;
  value: string;
  oldValue: string;
}

export interface UpdateStyleAction extends BaseAction {
  type: 'update-style';
  oid: string;
  updates: StyleUpdate[];
}

export interface UpdateTextAction extends BaseAction {
  type: 'update-text';
  oid: string;
  newText: string;
  oldText: string;
}

export interface UpdateClassAction extends BaseAction {
  type: 'update-class';
  oid: string;
  newClassName: string;
  oldClassName: string;
}

export type Action = UpdateStyleAction | UpdateTextAction | UpdateClassAction;

/**
 * Check if an action can be undone
 */
export function isUndoable(action: Action): boolean {
  return true; // All our actions are undoable for this demo
}

/**
 * Create the inverse of an action (for undo)
 */
export function createInverseAction(action: Action): Action {
  switch (action.type) {
    case 'update-style':
      return {
        ...action,
        timestamp: Date.now(),
        updates: action.updates.map((u) => ({
          property: u.property,
          value: u.oldValue,
          oldValue: u.value,
        })),
      };

    case 'update-text':
      return {
        ...action,
        timestamp: Date.now(),
        newText: action.oldText,
        oldText: action.newText,
      };

    case 'update-class':
      return {
        ...action,
        timestamp: Date.now(),
        newClassName: action.oldClassName,
        oldClassName: action.newClassName,
      };

    default:
      return action;
  }
}
