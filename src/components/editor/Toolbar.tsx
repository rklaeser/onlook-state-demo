'use client';

import { observer } from 'mobx-react-lite';
import type { ActionManager } from '@/lib/actions';
import type { EditorStore } from '@/lib/stores';
import { stylesheetManager } from '@/lib/style-manager';

interface ToolbarProps {
  actionManager: ActionManager;
  editorStore: EditorStore;
}

/**
 * Toolbar component - undo/redo controls and status display
 */
export const Toolbar = observer(({ actionManager, editorStore }: ToolbarProps) => {
  const handleUndo = () => {
    actionManager.undo();
  };

  const handleRedo = () => {
    actionManager.redo();
  };

  const handleClearSelection = () => {
    editorStore.clearSelection();
  };

  return (
    <div className="flex items-center justify-between px-6 py-3 bg-white border-b border-gray-200">
      <div className="flex items-center gap-4">
        <h2 className="text-lg font-semibold text-gray-900">
          Onlook State Demo
        </h2>

        {editorStore.hasSelection && (
          <div className="flex items-center gap-2">
            <span className="text-sm text-gray-500">Selected:</span>
            <code className="px-2 py-1 bg-blue-50 text-blue-700 rounded text-xs font-mono">
              {editorStore.selectedOid}
            </code>
            <button
              onClick={handleClearSelection}
              className="text-xs text-gray-500 hover:text-gray-700 underline"
            >
              Clear
            </button>
          </div>
        )}
      </div>

      <div className="flex items-center gap-2">
        <button
          onClick={handleUndo}
          disabled={!actionManager.canUndo}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm font-medium transition-colors disabled:opacity-40 disabled:cursor-not-allowed bg-gray-100 text-gray-700 hover:bg-gray-200 disabled:hover:bg-gray-100"
          title="Undo (Ctrl+Z)"
        >
          <svg
            className="w-4 h-4"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M3 10h10a8 8 0 018 8v2M3 10l6 6m-6-6l6-6"
            />
          </svg>
          Undo
        </button>

        <button
          onClick={handleRedo}
          disabled={!actionManager.canRedo}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm font-medium transition-colors disabled:opacity-40 disabled:cursor-not-allowed bg-gray-100 text-gray-700 hover:bg-gray-200 disabled:hover:bg-gray-100"
          title="Redo (Ctrl+Shift+Z)"
        >
          Redo
          <svg
            className="w-4 h-4"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M21 10h-10a8 8 0 00-8 8v2M21 10l-6 6m6-6l-6-6"
            />
          </svg>
        </button>

        <button
          onClick={() => {
            // Clear all stylesheet styles (Onlook approach)
            stylesheetManager.clearAll();
            editorStore.clearSelection();
          }}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm font-medium transition-colors bg-gray-100 text-gray-700 hover:bg-gray-200"
          title="Clear stylesheet styles to see code changes"
        >
          Clear Styles
        </button>

        <div className="ml-2 pl-2 border-l border-gray-300 text-xs text-gray-500">
          <span className="font-mono">
            {actionManager.history.undoCount} actions
          </span>
        </div>
      </div>
    </div>
  );
});

Toolbar.displayName = 'Toolbar';
