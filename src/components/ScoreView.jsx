import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react';
import abcjs from 'abcjs';
import { hasParenMeter, isChant, renderableAbc } from '../abcUtils.js';

/** Map startChar -> SVG elements for every note/rest in a rendered tune. */
function buildCharMap(visualObj) {
  const map = new Map();
  for (const line of visualObj.lines || []) {
    for (const staff of line.staff || []) {
      for (const voice of staff.voices || []) {
        for (const el of voice) {
          if (el.el_type !== 'note' || !el.abselem) continue;
          const els = map.get(el.startChar) || [];
          els.push(...(el.abselem.elemset || []));
          map.set(el.startChar, els);
        }
      }
    }
  }
  return map;
}

/** Draw "(C)" in the gap that renderableAbc() leaves at the start of the first staff. */
function drawParenMeter(root) {
  const NS = 'http://www.w3.org/2000/svg';
  const svg = root.querySelector('svg');
  const key = root.querySelector('.abcjs-key-signature') || root.querySelector('.abcjs-clef');
  const note = root.querySelector('.abcjs-note');
  const staff = root.querySelector('.abcjs-staff');
  if (!svg || !key || !note || !staff) return;
  let k, n, st;
  try { k = key.getBBox(); n = note.getBBox(); st = staff.getBBox(); } catch (e) { return; }
  const size = st.height * 0.8;
  const x = k.x + k.width + (n.x - k.x - k.width) * 0.52;
  const t = document.createElementNS(NS, 'text');
  t.textContent = '(C)';
  t.setAttribute('font-weight', 'normal');
  t.setAttribute('stroke', 'none'); // the score's <svg> strokes everything by default, which looks bold
  t.setAttribute('x', x);
  t.setAttribute('y', st.y + st.height / 2 + size * 0.35);
  t.setAttribute('text-anchor', 'middle');
  t.setAttribute('font-size', size);
  t.setAttribute('font-family', 'Georgia, "Times New Roman", serif');
  t.setAttribute('fill', 'currentColor');
  t.setAttribute('class', 'paren-meter');
  t.setAttribute('aria-hidden', 'true');
  (staff.parentNode || svg).appendChild(t);
}

/**
 * Renders ABC as a staff that reflows to the container width.
 * Imperative handle: highlightEvent(timingEvent | null).
 */
const ScoreView = forwardRef(function ScoreView(
  { abc, scale = 1, transpose = 0, onRender, onNoteClick, selectedChar, markedChars, className = '' },
  ref,
) {
  const containerRef = useRef(null);
  const paperRef = useRef(null);
  const charMap = useRef(new Map());
  const playing = useRef([]);
  const [width, setWidth] = useState(0);
  const onClickRef = useRef(onNoteClick);
  onClickRef.current = onNoteClick;
  const onRenderRef = useRef(onRender);
  onRenderRef.current = onRender;

  // Track container width so the music reflows on phones and on rotate.
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return undefined;
    const ro = new ResizeObserver((entries) => {
      const w = Math.floor(entries[0].contentRect.width);
      setWidth((prev) => (Math.abs(prev - w) > 8 ? w : prev));
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    if (!width || !paperRef.current) return;
    let visualObj;
    try {
      // Lay the music out for the available width; 'resize' then scales the SVG to fit exactly.
      const staffwidth = Math.max(240, width / scale - 40);
      const narrow = staffwidth < 500;
      [visualObj] = abcjs.renderAbc(paperRef.current, renderableAbc(abc), {
        add_classes: true,
        responsive: 'resize',
        staffwidth,
        visualTranspose: transpose,
        // Unmetered chant uses invisible bars between words, so "measures" are single words
        // with long melismas: give them more room than metered hymns.
        wrap: isChant(abc)
          ? (staffwidth < 420
            ? { minSpacing: 1.6, maxSpacing: 3.2, preferredMeasuresPerLine: 4 }
            : { minSpacing: 2.2, maxSpacing: 3.4, preferredMeasuresPerLine: staffwidth < 700 ? 5 : 8 })
          : { minSpacing: 1.1, maxSpacing: 2.6, preferredMeasuresPerLine: staffwidth < 420 ? 2 : staffwidth < 700 ? 3 : 4 },
        paddingleft: 8,
        paddingright: 8,
        selectionColor: '#c0392b',
        foregroundColor: 'currentColor',
        clickListener: (abcElem) => {
          if (onClickRef.current && abcElem && abcElem.el_type === 'note') onClickRef.current(abcElem);
        },
        format: narrow ? {
          titlefont: '"Cormorant Garamond" 14 bold',
          subtitlefont: '"Raleway" 11',
          vocalfont: '"Cormorant Garamond" 15',
          composerfont: '"Raleway" 9 italic',
        } : {
          titlefont: '"Cormorant Garamond" 32 bold',
          subtitlefont: '"Raleway" 13',
          vocalfont: '"Cormorant Garamond" 16',
          composerfont: '"Raleway" 11 italic',
        },
      });
    } catch (e) {
      console.error(e);
      return;
    }
    // Transliterated lyrics (a second w: line in Latin script) are set smaller and in italics
    // under the Cyrillic; songs with Cyrillic only are unaffected.
    paperRef.current.querySelectorAll('.abcjs-lyric tspan').forEach((ts) => {
      const txt = ts.textContent || '';
      if (/[A-Za-z]/.test(txt) && !/[\u0400-\u04FF]/.test(txt)) ts.classList.add('lyric-latin');
    });
    if (hasParenMeter(abc)) drawParenMeter(paperRef.current);
    charMap.current = visualObj ? buildCharMap(visualObj) : new Map();
    playing.current = [];
    if (onRenderRef.current) onRenderRef.current(visualObj);
  }, [abc, width, scale, transpose]);

  // Persistent marks: selected note and pattern-search matches.
  useEffect(() => {
    const map = charMap.current;
    paperRef.current?.querySelectorAll('.mark-match, .mark-selected').forEach((n) => {
      n.classList.remove('mark-match', 'mark-selected');
    });
    (markedChars || []).forEach((c) => (map.get(c) || []).forEach((n) => n.classList.add('mark-match')));
    if (selectedChar != null) (map.get(selectedChar) || []).forEach((n) => n.classList.add('mark-selected'));
  });

  useImperativeHandle(ref, () => ({
    highlightEvent(ev) {
      playing.current.forEach((n) => n.classList.remove('playing'));
      playing.current = [];
      if (!ev || !ev.elements) return;
      ev.elements.forEach((group) => group.forEach((n) => {
        n.classList.add('playing');
        playing.current.push(n);
      }));
      const first = playing.current[0];
      if (first && first.getBoundingClientRect) {
        const r = first.getBoundingClientRect();
        if (r.top < 90 || r.bottom > window.innerHeight - 140) {
          window.scrollBy({ top: r.top - window.innerHeight / 3, behavior: 'smooth' });
        }
      }
    },
    scrollToChar(c) {
      const n = (charMap.current.get(c) || [])[0];
      if (n) {
        const r = n.getBoundingClientRect();
        window.scrollBy({ top: r.top - window.innerHeight / 3, behavior: 'smooth' });
      }
    },
  }), []);

  return (
    <div ref={containerRef} className={`score ${className}`}>
      <div ref={paperRef} />
    </div>
  );
});

export default ScoreView;
