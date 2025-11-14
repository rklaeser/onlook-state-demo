'use client';

import { useState, useEffect } from 'react';
import { EditorStore, CodeStore } from '@/lib/stores';
import { ActionManager } from '@/lib/actions';
import { Canvas, Inspector, CodeViewer, Toolbar } from '@/components/editor';

// Import demo component source code as strings
// Note: In a real implementation, these would be read from the file system
const DEMO_FILES = [
  {
    path: 'src/components/demo/SampleButton.tsx',
    code: `export default function SampleButton() {
  return (
    <button data-oid="oid-btn001" className="px-6 py-3 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors">
      Click me
    </button>
  );
}`,
  },
  {
    path: 'src/components/demo/SampleCard.tsx',
    code: `export default function SampleCard() {
  return (
    <div data-oid="oid-card001" className="max-w-sm rounded-lg overflow-hidden shadow-lg bg-white">
      <div data-oid="oid-card002" className="px-6 py-4">
        <h2 data-oid="oid-card003" className="font-bold text-xl mb-2 text-gray-800">
          Card Title
        </h2>
        <p data-oid="oid-card004" className="text-gray-700 text-base">
          This is a sample card component demonstrating Onlook&apos;s visual-to-code translation.
        </p>
      </div>
      <div data-oid="oid-card005" className="px-6 pt-4 pb-2">
        <span data-oid="oid-card006" className="inline-block bg-gray-200 rounded-full px-3 py-1 text-sm font-semibold text-gray-700 mr-2 mb-2">
          #demo
        </span>
        <span data-oid="oid-card007" className="inline-block bg-gray-200 rounded-full px-3 py-1 text-sm font-semibold text-gray-700 mr-2 mb-2">
          #onlook
        </span>
      </div>
    </div>
  );
}`,
  },
  {
    path: 'src/components/demo/SampleLayout.tsx',
    code: `import SampleButton from './SampleButton';
import SampleCard from './SampleCard';

export default function SampleLayout() {
  return (
    <div data-oid="oid-layout001" className="min-h-screen bg-gray-100 p-8">
      <div data-oid="oid-layout002" className="max-w-4xl mx-auto">
        <header data-oid="oid-layout003" className="mb-8">
          <h1 data-oid="oid-layout004" className="text-4xl font-bold text-gray-900 mb-2">
            Onlook State Management Demo
          </h1>
          <p data-oid="oid-layout005" className="text-gray-600">
            Click any element to select it, then modify styles in the inspector
          </p>
        </header>

        <main data-oid="oid-layout006" className="space-y-8">
          <section data-oid="oid-layout007" className="bg-white p-6 rounded-lg shadow">
            <h2 data-oid="oid-layout008" className="text-2xl font-semibold text-gray-800 mb-4">
              Interactive Components
            </h2>
            <div data-oid="oid-layout009" className="flex gap-4 items-center">
              <SampleButton />
              <span data-oid="oid-layout010" className="text-gray-500">
                Try changing the button color
              </span>
            </div>
          </section>

          <section data-oid="oid-layout011">
            <SampleCard />
          </section>

          <section data-oid="oid-layout012" className="bg-white p-6 rounded-lg shadow">
            <h3 data-oid="oid-layout013" className="text-xl font-medium text-gray-800 mb-3">
              How it works
            </h3>
            <ul data-oid="oid-layout014" className="list-disc list-inside space-y-2 text-gray-700">
              <li data-oid="oid-layout015">Each element has a unique OID (Onlook ID)</li>
              <li data-oid="oid-layout016">Visual changes create actions in the action manager</li>
              <li data-oid="oid-layout017">Actions are transformed into AST modifications</li>
              <li data-oid="oid-layout018">Code is regenerated and displayed in real-time</li>
              <li data-oid="oid-layout019">Undo/redo maintains full history</li>
            </ul>
          </section>
        </main>
      </div>
    </div>
  );
}`,
  },
];

export default function Home() {
  const [editorStore] = useState(() => new EditorStore());
  const [codeStore] = useState(() => new CodeStore());
  const [actionManager] = useState(() => new ActionManager(codeStore, editorStore));
  const [initialized, setInitialized] = useState(false);

  // Initialize code store with demo files
  useEffect(() => {
    const init = async () => {
      await codeStore.initialize(DEMO_FILES);
      setInitialized(true);
    };

    init();
  }, [codeStore]);

  if (!initialized) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-100">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mb-4"></div>
          <p className="text-gray-600">Initializing demo...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-screen bg-gray-100">
      {/* Toolbar */}
      <Toolbar actionManager={actionManager} editorStore={editorStore} />

      {/* Main content: Canvas + Code Viewer + Inspector */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left: Canvas */}
        <div className="flex-1 border-r border-gray-200 overflow-hidden">
          <Canvas editorStore={editorStore} />
        </div>

        {/* Right: Inspector + Code Viewer */}
        <div className="w-[600px] flex flex-col border-r border-gray-200">
          {/* Inspector */}
          <div className="h-[400px] border-b border-gray-200 overflow-auto bg-white">
            <Inspector editorStore={editorStore} actionManager={actionManager} />
          </div>

          {/* Code Viewer */}
          <div className="flex-1 overflow-hidden">
            <CodeViewer codeStore={codeStore} editorStore={editorStore} />
          </div>
        </div>
      </div>
    </div>
  );
}
