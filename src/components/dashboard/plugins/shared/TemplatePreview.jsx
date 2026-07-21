import React, { useState, useEffect, useRef, useCallback } from 'react';

/**
 * TemplatePreview
 * 
 * Reusable preview component used by both the Code Editor and AI Customizer plugins.
 * Renders the store template inside an isolated iframe and supports live code updates.
 * 
 * Props:
 *   storeId            — String. Which store to preview.
 *   liveCode           — String|null. If provided, renders this code instead of DB code.
 *   scale              — Number (0-1). Default 0.6. Scales the preview.
 *   onSectionClick     — Function. Called when a section is clicked. Receives sectionId.
 *   highlightedSection — String|null. Section to highlight in the preview.
 *   className          — String. Additional CSS class for the container.
 *   style              — Object. Additional inline styles for the container.
 */
const TemplatePreview = ({
  storeId,
  liveCode = null,
  scale = 0.6,
  onSectionClick,
  highlightedSection = null,
  className = '',
  style = {},
  page = 'home',
  pageSlug = null
}) => {
  const iframeRef = useRef(null);
  const debounceTimerRef = useRef(null);
  const [iframeReady, setIframeReady] = useState(false);
  const [compiling, setCompiling] = useState(false);
  const [renderError, setRenderError] = useState(null);
  const lastSentCodeRef = useRef(null);

  // Construct the preview URL
  const previewUrl = `/template-preview/${storeId}?page=${page}` + (pageSlug ? `&pageSlug=${pageSlug}` : '');

  // Listen for messages from the iframe
  useEffect(() => {
    function handleMessage(event) {
      const { data } = event;
      if (!data || typeof data !== 'object') return;

      switch (data.type) {
        case 'READY':
          setIframeReady(true);
          setCompiling(false);
          // Send initial code if we have it
          if (liveCode && iframeRef.current?.contentWindow) {
            iframeRef.current.contentWindow.postMessage({
              type: 'UPDATE_CODE',
              code: liveCode
            }, '*');
            lastSentCodeRef.current = liveCode;
          }
          break;

        case 'SECTION_CLICKED':
          if (onSectionClick && data.sectionId) {
            onSectionClick(data.sectionId);
          }
          break;

        case 'RENDER_SUCCESS':
          setCompiling(false);
          setRenderError(null);
          break;

        case 'RENDER_ERROR':
          setCompiling(false);
          setRenderError(data.error || 'Unknown render error');
          break;

        default:
          break;
      }
    }

    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, [liveCode, onSectionClick]);

  // Debounced code updates to iframe (800ms debounce)
  useEffect(() => {
    if (!liveCode || !iframeReady || !iframeRef.current?.contentWindow) return;
    if (liveCode === lastSentCodeRef.current) return;

    setCompiling(true);

    // Clear existing timer
    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
    }

    // Set new debounced timer
    debounceTimerRef.current = setTimeout(() => {
      if (iframeRef.current?.contentWindow) {
        iframeRef.current.contentWindow.postMessage({
          type: 'UPDATE_CODE',
          code: liveCode
        }, '*');
        lastSentCodeRef.current = liveCode;
      }
    }, 800);

    return () => {
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
      }
    };
  }, [liveCode, iframeReady]);

  // Send highlight updates to iframe
  useEffect(() => {
    if (!iframeReady || !iframeRef.current?.contentWindow) return;

    iframeRef.current.contentWindow.postMessage({
      type: 'HIGHLIGHT_SECTION',
      sectionId: highlightedSection
    }, '*');
  }, [highlightedSection, iframeReady]);

  // Send page change updates to iframe
  useEffect(() => {
    if (!iframeReady || !iframeRef.current?.contentWindow) return;

    iframeRef.current.contentWindow.postMessage({
      type: 'CHANGE_PAGE',
      page,
      pageSlug
    }, '*');
  }, [page, pageSlug, iframeReady]);

  // Force immediate update (bypass debounce) — exposed for parent use
  const forceUpdate = useCallback((code) => {
    if (iframeRef.current?.contentWindow && iframeReady) {
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
      }
      iframeRef.current.contentWindow.postMessage({
        type: 'UPDATE_CODE',
        code
      }, '*');
      lastSentCodeRef.current = code;
      setCompiling(true);
    }
  }, [iframeReady]);

  // Compute scale transform
  const isScaled = scale !== 1 && scale !== undefined && scale !== null;
  const iframeWidth = isScaled ? 1440 : '100%'; 
  const iframeHeight = isScaled ? 900 : '100%';
  const containerWidth = isScaled ? `${iframeWidth * scale}px` : '100%';
  const containerHeight = isScaled ? `${iframeHeight * scale}px` : '100%';

  return (
    <div
      className={`template-preview-container ${className}`}
      style={{
        position: 'relative',
        width: '100%',
        maxWidth: containerWidth,
        height: containerHeight,
        overflow: 'hidden',
        borderRadius: '12px',
        border: '1px solid #e2e8f0',
        background: '#f1f5f9',
        boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1), 0 2px 4px -2px rgba(0,0,0,0.1)',
        ...style
      }}
    >
      {/* Skeleton Loading */}
      {!iframeReady && (
        <div style={styles.skeleton}>
          <div style={styles.skeletonHeader} />
          <div style={styles.skeletonHero} />
          <div style={styles.skeletonGrid}>
            {[1, 2, 3, 4].map(i => (
              <div key={i} style={styles.skeletonCard} />
            ))}
          </div>
          <div style={styles.skeletonFooter} />
          <div style={styles.skeletonOverlay}>
            <div style={styles.skeletonSpinner} />
            <span style={styles.skeletonText}>Loading preview...</span>
          </div>
        </div>
      )}

      {/* Compiling Indicator */}
      {compiling && iframeReady && (
        <div style={styles.compilingBadge}>
          <div style={styles.compilingDot} />
          Compiling...
        </div>
      )}

      {/* Render Error Overlay */}
      {renderError && iframeReady && (
        <div style={styles.errorOverlay}>
          <div style={styles.errorBadge}>⚠️ Error</div>
          <p style={styles.errorText}>{renderError}</p>
        </div>
      )}

      {/* Preview Iframe */}
      <iframe
        ref={iframeRef}
        src={previewUrl}
        title="Template Preview"
        style={{
          width: isScaled ? `${iframeWidth}px` : '100%',
          height: isScaled ? `${iframeHeight}px` : '100%',
          border: 'none',
          transform: isScaled ? `scale(${scale})` : 'none',
          transformOrigin: 'top left',
          pointerEvents: iframeReady ? 'auto' : 'none',
          opacity: iframeReady ? 1 : 0,
          transition: 'opacity 0.3s ease'
        }}
        sandbox="allow-scripts allow-same-origin"
      />

      {/* CSS animations */}
      <style>{`
        @keyframes preview-pulse {
          0%, 100% { opacity: 0.4; }
          50% { opacity: 0.7; }
        }
        @keyframes preview-spin {
          to { transform: rotate(360deg); }
        }
        @keyframes preview-blink {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.3; }
        }
      `}</style>
    </div>
  );
};

const styles = {
  // Skeleton loading styles
  skeleton: {
    position: 'absolute',
    inset: 0,
    background: '#f8fafc',
    padding: '16px',
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
    zIndex: 10
  },
  skeletonHeader: {
    height: '40px',
    background: '#e2e8f0',
    borderRadius: '8px',
    animation: 'preview-pulse 1.5s ease-in-out infinite'
  },
  skeletonHero: {
    height: '120px',
    background: '#e2e8f0',
    borderRadius: '8px',
    animation: 'preview-pulse 1.5s ease-in-out infinite 0.2s'
  },
  skeletonGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(4, 1fr)',
    gap: '8px',
    flex: 1
  },
  skeletonCard: {
    background: '#e2e8f0',
    borderRadius: '8px',
    animation: 'preview-pulse 1.5s ease-in-out infinite 0.4s'
  },
  skeletonFooter: {
    height: '32px',
    background: '#e2e8f0',
    borderRadius: '8px',
    animation: 'preview-pulse 1.5s ease-in-out infinite 0.6s'
  },
  skeletonOverlay: {
    position: 'absolute',
    inset: 0,
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '12px'
  },
  skeletonSpinner: {
    width: '32px',
    height: '32px',
    border: '3px solid #cbd5e1',
    borderTopColor: '#6366f1',
    borderRadius: '50%',
    animation: 'preview-spin 0.8s linear infinite'
  },
  skeletonText: {
    color: '#64748b',
    fontSize: '13px',
    fontFamily: 'Inter, system-ui, sans-serif'
  },

  // Compiling indicator
  compilingBadge: {
    position: 'absolute',
    top: '12px',
    right: '12px',
    zIndex: 20,
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    background: 'rgba(99, 102, 241, 0.95)',
    color: 'white',
    padding: '6px 14px',
    borderRadius: '999px',
    fontSize: '12px',
    fontWeight: '500',
    fontFamily: 'Inter, system-ui, sans-serif',
    boxShadow: '0 2px 8px rgba(99, 102, 241, 0.3)',
    backdropFilter: 'blur(8px)'
  },
  compilingDot: {
    width: '8px',
    height: '8px',
    background: '#a5f3fc',
    borderRadius: '50%',
    animation: 'preview-blink 1s ease-in-out infinite'
  },

  // Error overlay
  errorOverlay: {
    position: 'absolute',
    bottom: '12px',
    left: '12px',
    right: '12px',
    zIndex: 20,
    background: 'rgba(220, 38, 38, 0.95)',
    color: 'white',
    padding: '12px 16px',
    borderRadius: '8px',
    backdropFilter: 'blur(8px)',
    boxShadow: '0 4px 12px rgba(220, 38, 38, 0.3)'
  },
  errorBadge: {
    fontSize: '13px',
    fontWeight: '600',
    marginBottom: '4px',
    fontFamily: 'Inter, system-ui, sans-serif'
  },
  errorText: {
    fontSize: '12px',
    margin: 0,
    opacity: 0.9,
    fontFamily: '"Fira Code", "Consolas", monospace',
    wordBreak: 'break-word'
  }
};

export default TemplatePreview;
