import React, { useCallback, useLayoutEffect, useRef, useState } from 'react';
import { FiMinus, FiPlus, FiRotateCcw } from 'react-icons/fi';

const MIN_ZOOM = 0.5;
const MAX_ZOOM = 1.5;
const ZOOM_STEP = 0.1;
const DEFAULT_ZOOM = 0.7;

const clampZoom = (value) => Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, Math.round(value * 10) / 10));

const ResumePreviewPanel = ({
  containerId,
  children,
  label = '2-page preview (Page 1 · Page 2)',
  minHeightClass = 'min-h-[640px]'
}) => {
  const contentRef = useRef(null);
  const [zoom, setZoom] = useState(DEFAULT_ZOOM);
  const [contentHeight, setContentHeight] = useState(0);

  const measure = useCallback(() => {
    const el = contentRef.current;
    if (el) {
      setContentHeight(el.offsetHeight);
    }
  }, []);

  useLayoutEffect(() => {
    measure();
    const el = contentRef.current;
    if (!el) return undefined;

    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, [measure, children]);

  const zoomIn = () => setZoom((z) => clampZoom(z + ZOOM_STEP));
  const zoomOut = () => setZoom((z) => clampZoom(z - ZOOM_STEP));
  const resetZoom = () => setZoom(DEFAULT_ZOOM);

  const zoomPercent = Math.round(zoom * 100);
  const atMin = zoom <= MIN_ZOOM;
  const atMax = zoom >= MAX_ZOOM;

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-end gap-2">
        <div className="flex items-center gap-1 rounded-lg border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-800 p-0.5 shadow-sm">
          <button
            type="button"
            onClick={zoomOut}
            disabled={atMin}
            aria-label="Zoom out"
            className="p-2 rounded-md text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 disabled:opacity-40 disabled:pointer-events-none transition-colors"
          >
            <FiMinus className="w-4 h-4" />
          </button>
          <span className="min-w-[3.25rem] text-center text-xs font-medium text-gray-700 dark:text-gray-200 tabular-nums">
            {zoomPercent}%
          </span>
          <button
            type="button"
            onClick={zoomIn}
            disabled={atMax}
            aria-label="Zoom in"
            className="p-2 rounded-md text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 disabled:opacity-40 disabled:pointer-events-none transition-colors"
          >
            <FiPlus className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={resetZoom}
            aria-label="Reset zoom"
            title="Reset zoom"
            className="p-2 rounded-md text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 border-l border-gray-200 dark:border-gray-600 transition-colors"
          >
            <FiRotateCcw className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div
        className={`border rounded-lg p-4 dark:border-gray-600 overflow-auto bg-gray-100 dark:bg-gray-900/30 flex justify-center items-start ${minHeightClass}`}
      >
        <div
          className="relative w-full flex justify-center"
          style={{ height: contentHeight ? contentHeight * zoom : 'auto', minHeight: 200 }}
        >
          <div
            ref={contentRef}
            className="origin-top shrink-0"
            style={{
              transform: `scale(${zoom})`,
              transformOrigin: 'top center'
            }}
          >
            <div
              id={containerId}
              className="flex flex-col items-center gap-2 py-2"
            >
              {children}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ResumePreviewPanel;
