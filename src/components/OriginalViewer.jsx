import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useLang } from '../i18n.jsx';

const ZOOMS = [1, 1.5, 2, 3, 4];

/**
 * Full-screen viewer for photos of the original manuscript.
 * Keys: ←/→ page, +/− zoom, 0 fit, Esc close. Click the page to toggle fit / 2×.
 */
export default function OriginalViewer({ images, title, onClose }) {
  const { t } = useLang();
  const [index, setIndex] = useState(0);
  const [zoom, setZoom] = useState(0); // index into ZOOMS; 0 = fit to screen
  const stageRef = useRef(null);
  const closeRef = useRef(null);
  const count = images.length;

  const go = (d) => {
    setIndex((i) => Math.min(count - 1, Math.max(0, i + d)));
    setZoom(0);
  };
  const zoomBy = (d) => setZoom((z) => Math.min(ZOOMS.length - 1, Math.max(0, z + d)));

  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeRef.current?.focus();
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
      else if (e.key === 'ArrowLeft') go(-1);
      else if (e.key === 'ArrowRight') go(1);
      else if (e.key === '+' || e.key === '=') zoomBy(1);
      else if (e.key === '-') zoomBy(-1);
      else if (e.key === '0') setZoom(0);
      else return;
      e.preventDefault();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = prevOverflow;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Start each page (and each zoom change) from the top-centre.
  useEffect(() => {
    const el = stageRef.current;
    if (el) {
      el.scrollTop = 0;
      el.scrollLeft = (el.scrollWidth - el.clientWidth) / 2;
    }
  }, [index, zoom]);

  const fitted = zoom === 0;
  const scale = ZOOMS[zoom];

  // Rendered into <body> so it covers the sticky header and the player dock.
  return createPortal(
    <div className="viewer" role="dialog" aria-modal="true" aria-label={`${t('originalTitle')}: ${title}`}>
      <div className="viewer-bar">
        <div className="viewer-title">
          <span className="viewer-kicker">{t('originalTitle')}</span>
          <span className="viewer-name">{title}</span>
        </div>
        <div className="viewer-tools">
          <button type="button" className="btn small" onClick={() => zoomBy(-1)} disabled={fitted} aria-label={t('zoomOut')}>−</button>
          <button type="button" className="btn small" onClick={() => setZoom(0)} disabled={fitted}>{t('fit')}</button>
          <button type="button" className="btn small" onClick={() => zoomBy(1)} disabled={zoom === ZOOMS.length - 1} aria-label={t('zoomIn')}>+</button>
          <button type="button" ref={closeRef} className="btn small primary" onClick={onClose}>{t('close')}</button>
        </div>
      </div>

      <div ref={stageRef} className={`viewer-stage ${fitted ? 'fit' : 'zoomed'}`}>
        <img
          key={images[index]}
          src={images[index]}
          alt={`${title} — ${index + 1} / ${count}`}
          style={fitted ? undefined : { width: `${scale * 100}%` }}
          onClick={() => setZoom((z) => (z === 0 ? 2 : 0))}
          draggable={false}
        />
      </div>

      {count > 1 && (
        <div className="viewer-pager">
          <button type="button" className="btn" onClick={() => go(-1)} disabled={index === 0} aria-label={t('prevPage')}>‹</button>
          <span className="viewer-count">{index + 1} / {count}</span>
          <button type="button" className="btn" onClick={() => go(1)} disabled={index === count - 1} aria-label={t('nextPage')}>›</button>
        </div>
      )}
    </div>,
    document.body,
  );
}
