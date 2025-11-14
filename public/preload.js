/**
 * Onlook Demo Preload Script
 * Lightweight iframe communication layer
 *
 * This script runs in the iframe and handles:
 * - Element selection via click events
 * - Style updates from parent window
 * - OID-based element tracking
 */

(function() {
  'use strict';

  console.log('[Preload] Initializing iframe communication...');

  // Store reference to parent window
  const parentWindow = window.parent;

  // Track if we're in iframe
  const isInIframe = window !== parentWindow;

  if (!isInIframe) {
    console.log('[Preload] Not in iframe, skipping initialization');
    return;
  }

  /**
   * Find element with data-oid by walking up the DOM tree
   */
  function findElementWithOid(element) {
    let current = element;
    while (current && current !== document.body) {
      const oid = current.getAttribute('data-oid');
      if (oid) {
        return { element: current, oid };
      }
      current = current.parentElement;
    }
    return null;
  }

  /**
   * Get computed styles for an element
   */
  function getComputedStyles(element) {
    const computed = window.getComputedStyle(element);
    return {
      backgroundColor: computed.backgroundColor,
      color: computed.color,
      padding: computed.padding,
      margin: computed.margin,
      fontSize: computed.fontSize,
      fontWeight: computed.fontWeight,
      border: computed.border,
      borderRadius: computed.borderRadius,
    };
  }

  /**
   * Send element data to parent window
   */
  function sendElementToParent(oid, element) {
    const rect = element.getBoundingClientRect();
    const computedStyles = getComputedStyles(element);

    parentWindow.postMessage({
      type: 'ELEMENT_SELECTED',
      payload: {
        oid,
        tagName: element.tagName.toLowerCase(),
        rect: {
          top: rect.top,
          left: rect.left,
          width: rect.width,
          height: rect.height,
        },
        computedStyles,
      }
    }, '*');
  }

  /**
   * Handle click events - select elements and notify parent
   */
  function handleClick(event) {
    event.preventDefault();
    event.stopPropagation();

    const result = findElementWithOid(event.target);
    if (result) {
      const { element, oid } = result;
      console.log('[Preload] Element clicked:', oid);

      // Remove previous selection
      document.querySelectorAll('.onlook-selected').forEach(el => {
        el.classList.remove('onlook-selected');
      });

      // Add selection to current element
      element.classList.add('onlook-selected');

      // Send to parent
      sendElementToParent(oid, element);
    }
  }

  /**
   * Apply style updates from parent window
   */
  function applyStyleUpdate(oid, styles) {
    const element = document.querySelector(`[data-oid="${oid}"]`);
    if (!element) {
      console.warn('[Preload] Element not found for OID:', oid);
      return;
    }

    console.log('[Preload] Applying styles to', oid, styles);

    // Apply each style property
    Object.entries(styles).forEach(([property, value]) => {
      element.style[property] = value;
    });
  }

  /**
   * Clear all dynamic styles (for HMR reset)
   */
  function clearAllStyles() {
    console.log('[Preload] Clearing all dynamic styles');
    document.querySelectorAll('[data-oid]').forEach(element => {
      element.style.cssText = '';
    });
  }

  /**
   * Handle messages from parent window
   */
  function handleMessage(event) {
    // In a real app, validate event.origin for security
    const { type, payload } = event.data;

    switch (type) {
      case 'UPDATE_STYLE':
        applyStyleUpdate(payload.oid, payload.styles);
        break;

      case 'CLEAR_STYLES':
        clearAllStyles();
        break;

      case 'PING':
        // Health check from parent
        parentWindow.postMessage({ type: 'PONG' }, '*');
        break;
    }
  }

  /**
   * Initialize when DOM is ready
   */
  function initialize() {
    console.log('[Preload] Setting up event listeners...');

    // Add click handler to document
    document.addEventListener('click', handleClick, true);

    // Listen for messages from parent
    window.addEventListener('message', handleMessage);

    // Notify parent that we're ready
    parentWindow.postMessage({ type: 'IFRAME_READY' }, '*');

    console.log('[Preload] Iframe ready for communication');
  }

  // Wait for DOM to be ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initialize);
  } else {
    initialize();
  }

  // Add selection styles
  const style = document.createElement('style');
  style.textContent = `
    .onlook-selected {
      outline: 2px solid #3b82f6 !important;
      outline-offset: 2px !important;
    }
  `;
  document.head.appendChild(style);

})();
