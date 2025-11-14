'use client';

import { observer } from 'mobx-react-lite';
import { useState, useEffect, useRef } from 'react';
import dynamic from 'next/dynamic';
import type { CodeStore, EditorStore } from '@/lib/stores';
import { stylesheetManager } from '@/lib/style-manager';

// Dynamically import Monaco to avoid SSR issues
const Editor = dynamic(() => import('@monaco-editor/react'), { ssr: false });

// Configure Monaco editor on mount
const handleEditorDidMount = (editor: any, monaco: any) => {
  // Disable TypeScript diagnostics to avoid false warnings
  monaco.languages.typescript.typescriptDefaults.setDiagnosticsOptions({
    noSemanticValidation: true,
    noSyntaxValidation: false,
  });

  // Configure compiler options
  monaco.languages.typescript.typescriptDefaults.setCompilerOptions({
    jsx: monaco.languages.typescript.JsxEmit.React,
    target: monaco.languages.typescript.ScriptTarget.ES2020,
    allowNonTsExtensions: true,
    moduleResolution: monaco.languages.typescript.ModuleResolutionKind.NodeJs,
    module: monaco.languages.typescript.ModuleKind.ESNext,
    noEmit: true,
    esModuleInterop: true,
    allowJs: true,
  });
};

interface CodeViewerProps {
  codeStore: CodeStore;
  editorStore: EditorStore;
}

/**
 * CodeViewer component - displays live code with Monaco editor
 */
export const CodeViewer = observer(({ codeStore, editorStore }: CodeViewerProps) => {
  const [selectedFile, setSelectedFile] = useState<string>('');

  const filePaths = codeStore.getFilePaths();

  // Get code directly from store - MobX observer will track changes
  const code = selectedFile ? codeStore.getFileCode(selectedFile) : '';

  // Set initial file
  useEffect(() => {
    if (!selectedFile && filePaths.length > 0) {
      setSelectedFile(filePaths[0]);
    }
  }, [selectedFile, filePaths]);

  // Auto-switch to file containing selected element
  useEffect(() => {
    if (editorStore.selectedOid) {
      const metadata = codeStore.getMetadata(editorStore.selectedOid);
      if (metadata && metadata.filePath !== selectedFile) {
        setSelectedFile(metadata.filePath);
      }
    }
  }, [editorStore.selectedOid, codeStore, selectedFile]);

  // Debounced file write
  const writeTimeoutRef = useRef<NodeJS.Timeout | undefined>(undefined);

  const handleCodeChange = async (filePath: string, newCode: string) => {
    // Clear previous timeout
    if (writeTimeoutRef.current) {
      clearTimeout(writeTimeoutRef.current);
    }

    // Debounce writes by 1 second
    writeTimeoutRef.current = setTimeout(async () => {
      try {
        console.log('Writing file:', filePath);

        // Write to actual file - Next.js HMR will pick it up
        const response = await fetch('/api/write-file', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ filePath, code: newCode }),
        });

        if (!response.ok) {
          console.error('Failed to write file:', await response.text());
        } else {
          console.log('✅ File written successfully, HMR should reload');

          // Clear stylesheet styles (simulates iframe reload like Onlook)
          // This ensures code changes are visible immediately
          stylesheetManager.clearAll();
        }
      } catch (error) {
        console.error('Error writing file:', error);
      }
    }, 1000);
  };

  if (!codeStore.isInitialized) {
    return (
      <div className="flex items-center justify-center h-full bg-gray-50">
        <p className="text-gray-500">Loading code...</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full bg-gray-900">
      {/* File tabs */}
      <div className="flex gap-1 bg-gray-800 px-2 py-1 border-b border-gray-700">
        {filePaths.map((path) => {
          const fileName = path.split('/').pop() || path;
          const isActive = path === selectedFile;

          return (
            <button
              key={path}
              onClick={() => setSelectedFile(path)}
              className={`px-3 py-1.5 text-sm rounded-t transition-colors ${
                isActive
                  ? 'bg-gray-900 text-white'
                  : 'text-gray-400 hover:text-gray-200 hover:bg-gray-700'
              }`}
            >
              {fileName}
            </button>
          );
        })}
      </div>

      {/* Code editor */}
      <div className="flex-1">
        <Editor
          height="100%"
          language="typescript"
          theme="vs-dark"
          value={code}
          onMount={handleEditorDidMount}
          onChange={(value) => {
            if (value && selectedFile) {
              handleCodeChange(selectedFile, value);
            }
          }}
          options={{
            readOnly: false,
            minimap: { enabled: false },
            fontSize: 13,
            lineNumbers: 'on',
            scrollBeyondLastLine: false,
            automaticLayout: true,
            tabSize: 2,
          }}
        />
      </div>
    </div>
  );
});

CodeViewer.displayName = 'CodeViewer';
