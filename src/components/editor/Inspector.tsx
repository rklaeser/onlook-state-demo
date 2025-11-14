'use client';

import { observer } from 'mobx-react-lite';
import { useState } from 'react';
import type { EditorStore } from '@/lib/stores';
import type { ActionManager, UpdateStyleAction, StyleUpdate } from '@/lib/actions';

interface InspectorProps {
  editorStore: EditorStore;
  actionManager: ActionManager;
}

/**
 * Inspector component - displays and edits properties of selected element
 */
export const Inspector = observer(({ editorStore, actionManager }: InspectorProps) => {
  const [backgroundColor, setBackgroundColor] = useState('');
  const [color, setColor] = useState('');
  const [padding, setPadding] = useState('');

  const { selectedElement } = editorStore;

  if (!selectedElement) {
    return (
      <div className="p-6 text-gray-500 text-center">
        <p>No element selected</p>
        <p className="text-sm mt-2">Click any element in the canvas to inspect it</p>
      </div>
    );
  }

  const handleStyleChange = (property: string, value: string, oldValue: string) => {
    if (!selectedElement) return;

    const updates: StyleUpdate[] = [{
      property,
      value,
      oldValue,
    }];

    const action: UpdateStyleAction = {
      type: 'update-style',
      oid: selectedElement.oid,
      updates,
      timestamp: Date.now(),
    };

    actionManager.execute(action);
  };

  const handleBackgroundColorChange = (e: React.FormEvent) => {
    e.preventDefault();
    if (backgroundColor) {
      const oldValue = selectedElement.computedStyles.backgroundColor;
      handleStyleChange('backgroundColor', backgroundColor, oldValue);
      setBackgroundColor('');
    }
  };

  const handleColorChange = (e: React.FormEvent) => {
    e.preventDefault();
    if (color) {
      const oldValue = selectedElement.computedStyles.color;
      handleStyleChange('color', color, oldValue);
      setColor('');
    }
  };

  const handlePaddingChange = (e: React.FormEvent) => {
    e.preventDefault();
    if (padding) {
      const oldValue = selectedElement.computedStyles.padding;
      handleStyleChange('padding', padding, oldValue);
      setPadding('');
    }
  };

  const currentBgColor = selectedElement.computedStyles.backgroundColor;
  const currentColor = selectedElement.computedStyles.color;
  const currentPadding = selectedElement.computedStyles.padding;

  return (
    <div className="p-6 space-y-6">
      <div>
        <h3 className="text-lg font-semibold text-gray-900 mb-2">Inspector</h3>
        <div className="text-sm text-gray-600 font-mono bg-gray-100 px-2 py-1 rounded">
          OID: {selectedElement.oid}
        </div>
      </div>

      <div className="space-y-4">
        <h4 className="font-medium text-gray-700">Current Styles</h4>

        <div className="space-y-2 text-sm">
          <div className="flex items-center gap-2">
            <span className="text-gray-600 w-32">Background:</span>
            <div className="flex items-center gap-2">
              <div
                className="w-6 h-6 rounded border border-gray-300"
                style={{ backgroundColor: currentBgColor }}
              />
              <span className="font-mono text-xs text-gray-700">{currentBgColor}</span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-gray-600 w-32">Color:</span>
            <div className="flex items-center gap-2">
              <div
                className="w-6 h-6 rounded border border-gray-300"
                style={{ backgroundColor: currentColor }}
              />
              <span className="font-mono text-xs text-gray-700">{currentColor}</span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-gray-600 w-32">Padding:</span>
            <span className="font-mono text-xs text-gray-700">{currentPadding}</span>
          </div>
        </div>
      </div>

      <div className="border-t pt-4 space-y-4">
        <h4 className="font-medium text-gray-700">Edit Styles</h4>

        <form onSubmit={handleBackgroundColorChange} className="space-y-2">
          <label className="block">
            <span className="text-sm text-gray-600">Background Color</span>
            <div className="flex gap-2 mt-1">
              <input
                type="text"
                value={backgroundColor}
                onChange={(e) => setBackgroundColor(e.target.value)}
                placeholder="e.g., #3b82f6, blue, rgb(59, 130, 246)"
                className="flex-1 px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <button
                type="submit"
                className="px-4 py-2 bg-blue-500 text-white rounded-md text-sm hover:bg-blue-600"
              >
                Apply
              </button>
            </div>
          </label>
        </form>

        <form onSubmit={handleColorChange} className="space-y-2">
          <label className="block">
            <span className="text-sm text-gray-600">Text Color</span>
            <div className="flex gap-2 mt-1">
              <input
                type="text"
                value={color}
                onChange={(e) => setColor(e.target.value)}
                placeholder="e.g., #ffffff, white"
                className="flex-1 px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <button
                type="submit"
                className="px-4 py-2 bg-blue-500 text-white rounded-md text-sm hover:bg-blue-600"
              >
                Apply
              </button>
            </div>
          </label>
        </form>

        <form onSubmit={handlePaddingChange} className="space-y-2">
          <label className="block">
            <span className="text-sm text-gray-600">Padding</span>
            <div className="flex gap-2 mt-1">
              <input
                type="text"
                value={padding}
                onChange={(e) => setPadding(e.target.value)}
                placeholder="e.g., 16px, 1rem, 10px 20px"
                className="flex-1 px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <button
                type="submit"
                className="px-4 py-2 bg-blue-500 text-white rounded-md text-sm hover:bg-blue-600"
              >
                Apply
              </button>
            </div>
          </label>
        </form>
      </div>
    </div>
  );
});

Inspector.displayName = 'Inspector';
