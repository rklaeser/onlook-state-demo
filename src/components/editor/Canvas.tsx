'use client';

import { observer } from 'mobx-react-lite';
import { useEffect, useRef, useState } from 'react';
import type { EditorStore } from '@/lib/stores';

interface CanvasProps {
  editorStore: EditorStore;
}

/**
 * Canvas component - renders iframe with isolated preview
 * Handles cross-frame communication for element selection
 */
export const Canvas = observer(({ editorStore }: CanvasProps) => {
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      // In production, validate event.origin for security
      const { type, payload } = event.data;

      switch (type) {
        case 'IFRAME_READY':
          console.log('[Canvas] Iframe is ready');
          setIsReady(true);
          break;

        case 'ELEMENT_SELECTED':
          console.log('[Canvas] Element selected in iframe:', payload.oid);
          // Store the selection data in the editor store
          editorStore.selectElementFromIframe(payload);
          break;

        case 'PONG':
          console.log('[Canvas] Iframe health check OK');
          break;
      }
    };

    window.addEventListener('message', handleMessage);

    return () => {
      window.removeEventListener('message', handleMessage);
    };
  }, [editorStore]);

  // Send message to iframe
  const sendToIframe = (message: any) => {
    if (iframeRef.current?.contentWindow) {
      iframeRef.current.contentWindow.postMessage(message, '*');
    }
  };

  // Expose sendToIframe to editorStore
  useEffect(() => {
    editorStore.setIframeSender(sendToIframe);
  }, [editorStore]);

  return (
    <div className="w-full h-full overflow-auto bg-gray-100 relative">
      {!isReady && (
        <div className="absolute inset-0 flex items-center justify-center bg-white z-10">
          <div className="text-center">
            <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500 mb-2"></div>
            <p className="text-gray-600 text-sm">Loading preview...</p>
          </div>
        </div>
      )}
      <iframe
        ref={iframeRef}
        src="/preview"
        className="w-full h-full border-none"
        sandbox="allow-same-origin allow-scripts"
        title="Preview"
      />
    </div>
  );
});

Canvas.displayName = 'Canvas';
