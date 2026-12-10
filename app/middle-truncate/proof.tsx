"use client";

import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { EDGE_ROWS, TWEET_ROWS, type FileRow } from "./names";
import { referenceTruncate } from "./reference";
import { ADD_ONS, CORE_CSS, TECHNIQUE_MARKUP, minifiedLength } from "./technique";

const MIN_WIDTH = 24;
const MAX_WIDTH = 640;
const DEFAULT_WIDTH = 300;

/* The name, the way the technique wants it: once as text, once in data-name. */
function MiddleTruncate({ name }: { name: string }) {
  return (
    <span className="mt" data-name={name}>
      <span>
        <span dir="auto">{name}</span>
      </span>
    </span>
  );
}

/* The canvas reference, laid out as plain text at the width the name gets. */
function ReferenceTruncate({ name }: { name: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [text, setText] = useState(name);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    let frame = 0;
    const update = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const r = referenceTruncate(name, el.getBoundingClientRect().width, el);
        setText(r.fits ? name : `${r.head}…${r.tail}`);
      });
    };
    const observer = new ResizeObserver(update);
    observer.observe(el);
    document.fonts?.ready.then(update);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [name]);

  return (
    <span ref={ref} className="mtp-ref" dir="auto">
      {text}
    </span>
  );
}

function FileIcon({ kind }: { kind: string }) {
  return (
    <span className="mtp-icon" data-kind={kind} aria-hidden="true">
      <svg viewBox="0 0 16 20" width="16" height="20">
        <path d="M2 0h8l6 6v12a2 2 0 0 1-2 2H2a2 2 0 0 1-2-2V2a2 2 0 0 1 2-2Z" />
        <path d="M10 0v4a2 2 0 0 0 2 2h4" className="mtp-icon-fold" />
      </svg>
    </span>
  );
}

function FileList({ rows, reference, label }: { rows: FileRow[]; reference: boolean; label: string }) {
  return (
    <ul className="mtp-list" aria-label={label}>
      {rows.map((row) => (
        <li key={row.name} className={row.listClass ? `mtp-row ${row.listClass}` : "mtp-row"}>
          <FileIcon kind={row.kind} />
          <div className="mtp-names">
            <MiddleTruncate name={row.name} />
            <div className="mtp-ref-slot" aria-hidden={!reference || undefined} inert={!reference || undefined}>
              <div>
                <ReferenceTruncate name={row.name} />
              </div>
            </div>
          </div>
          <span className="mtp-date">{row.date}</span>
          {row.note && <span className="mtp-note">{row.note}</span>}
        </li>
      ))}
    </ul>
  );
}

function CopyButton({ text, label }: { text: string; label: string }) {
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    if (!copied) return;
    const t = setTimeout(() => setCopied(false), 1600);
    return () => clearTimeout(t);
  }, [copied]);
  return (
    <button
      type="button"
      className="mtp-copy"
      data-copied={copied || undefined}
      aria-label={label}
      onClick={() => navigator.clipboard?.writeText(text).then(() => setCopied(true))}
    >
      <span className="mtp-copy-icons" aria-hidden="true">
        <svg viewBox="0 0 16 16" className="mtp-copy-copy">
          <rect x="5.5" y="5.5" width="8" height="8" rx="2" />
          <path d="M10.5 3.5v-.25A1.75 1.75 0 0 0 8.75 1.5h-5.5A1.75 1.75 0 0 0 1.5 3.25v5.5c0 .97.78 1.75 1.75 1.75h.25" />
        </svg>
        <svg viewBox="0 0 16 16" className="mtp-copy-check">
          <path d="m3.5 8.5 3 3 6-7" />
        </svg>
      </span>
      <span className="mtp-copy-labels" aria-hidden="true">
        <span data-on={!copied || undefined}>Copy</span>
        <span data-on={copied || undefined}>Copied</span>
      </span>
      <span className="mtp-sr" aria-live="polite">
        {copied ? "Copied" : ""}
      </span>
    </button>
  );
}

/* Code with its comments dimmed. */
function Code({ children }: { children: string }) {
  const parts = children.split(/(\/\*[\s\S]*?\*\/)/g);
  return (
    <pre className="mtp-pre">
      <code>{parts.map((p, i) => (p.startsWith("/*") ? <span key={i} className="mtp-comment">{p}</span> : p))}</code>
    </pre>
  );
}

function Chip({ checked, onChange, children }: { checked: boolean; onChange: (on: boolean) => void; children: ReactNode }) {
  return (
    <label className="mtp-chip">
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      <span className="mtp-chip-dot" aria-hidden="true" />
      <span>{children}</span>
    </label>
  );
}

export function MiddleTruncateProof() {
  const [width, setWidth] = useState(DEFAULT_WIDTH);
  const [room, setRoom] = useState(MAX_WIDTH);
  const [reference, setReference] = useState(false);
  const [rtlPage, setRtlPage] = useState(false);
  const [largeText, setLargeText] = useState(false);
  const [addOns, setAddOns] = useState<string[]>([]);
  const [dragging, setDragging] = useState(false);
  const toggleAddOn = (id: string, on: boolean) =>
    setAddOns((prev) => (on ? [...prev, id] : prev.filter((x) => x !== id)));
  const bench = useRef<HTMLDivElement>(null);
  const drag = useRef<{ x: number; w: number } | null>(null);
  const widthId = useId();

  // The list can't be wider than the bench it sits on.
  useEffect(() => {
    const el = bench.current;
    if (!el) return;
    const observer = new ResizeObserver(() => {
      const cs = getComputedStyle(el);
      const inner = el.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
      setRoom(Math.max(MIN_WIDTH, Math.min(MAX_WIDTH, Math.floor(inner))));
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const max = room;
  const shown = Math.min(width, max);
  const clamp = useCallback((w: number) => Math.round(Math.max(MIN_WIDTH, Math.min(max, w))), [max]);
  // The list is centred, so the handle moves half as far as the list grows: double the pointer's travel.
  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = { x: e.clientX, w: shown };
    setDragging(true);
  };
  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!drag.current) return;
    const dx = (e.clientX - drag.current.x) * (rtlPage ? -2 : 2);
    setWidth(clamp(drag.current.w + dx));
  };
  const endDrag = () => {
    drag.current = null;
    setDragging(false);
  };

  return (
    <>
      {ADD_ONS.filter((a) => addOns.includes(a.id)).map((a) => (
        <style key={a.id} dangerouslySetInnerHTML={{ __html: a.css }} />
      ))}

      <section className="mtp-bench" aria-label="Demo">
        <div ref={bench} className="mtp-bench-stage" data-dragging={dragging || undefined}>
          <div
            className="mtp-stage"
            style={{ width: shown }}
            dir={rtlPage ? "rtl" : "ltr"}
            data-large={largeText || undefined}
            data-reference={reference || undefined}
          >
            <FileList rows={TWEET_ROWS} reference={reference} label="File names" />
            <FileList rows={EDGE_ROWS} reference={reference} label="Edge cases" />
            <div
              className="mtp-handle"
              aria-hidden="true"
              onPointerDown={onPointerDown}
              onPointerMove={onPointerMove}
              onPointerUp={endDrag}
              onPointerCancel={endDrag}
              onDoubleClick={() => setWidth(DEFAULT_WIDTH)}
            />
          </div>
        </div>

        <div className="mtp-bench-controls">
          <div className="mtp-ruler" style={{ "--p": `${((shown - MIN_WIDTH) / Math.max(1, max - MIN_WIDTH)) * 100}%` } as CSSProperties}>
            <label htmlFor={widthId} className="mtp-ruler-label">
              Width
            </label>
            <div className="mtp-ruler-track">
              <input
                id={widthId}
                type="range"
                min={MIN_WIDTH}
                max={max}
                value={shown}
                onChange={(e) => setWidth(Number(e.target.value))}
              />
            </div>
            <output htmlFor={widthId}>{shown}px</output>
          </div>

          <fieldset className="mtp-chips">
            <legend>View</legend>
            <Chip checked={reference} onChange={setReference}>
              Canvas reference
            </Chip>
            <Chip checked={rtlPage} onChange={setRtlPage}>
              Right-to-left page
            </Chip>
            <Chip checked={largeText} onChange={setLargeText}>
              200% text
            </Chip>
          </fieldset>
          <fieldset className="mtp-chips">
            <legend>Add-ons</legend>
            {ADD_ONS.map((a) => (
              <Chip key={a.id} checked={addOns.includes(a.id)} onChange={(on) => toggleAddOn(a.id, on)}>
                {a.title}
              </Chip>
            ))}
          </fieldset>
        </div>
      </section>

      <p className="mtp-hint" data-show={reference || undefined}>
        {reference
          ? "Under each name, in grey: the same rule worked out with canvas, to check the CSS against."
          : "Drag the list’s edge or the ruler. Double-click the edge to reset."}
      </p>

      <section className="mtp-section" aria-labelledby="mtp-markup">
        <div className="mtp-section-head">
          <h2 id="mtp-markup">Markup</h2>
          <CopyButton text={TECHNIQUE_MARKUP} label="Copy markup" />
        </div>
        <Code>{TECHNIQUE_MARKUP}</Code>
        <p>
          The name goes in twice from the same variable: once as the text that copy, find and screen readers get, once
          in <code>data-name</code> for the CSS to draw from. <code>dir=&quot;auto&quot;</code> keeps each name’s own
          direction.
        </p>
      </section>

      <section className="mtp-section" aria-labelledby="mtp-css">
        <div className="mtp-section-head">
          <h2 id="mtp-css">CSS</h2>
          <CopyButton text={CORE_CSS} label="Copy CSS" />
        </div>
        <Code>{CORE_CSS}</Code>
        <p>{minifiedLength(CORE_CSS)} characters minified.</p>
      </section>

      <section className="mtp-section" aria-labelledby="mtp-add-ons">
        <h2 id="mtp-add-ons">Add-ons</h2>
        <p className="mtp-section-intro">Each covers one case the core leaves out. Add only what your list needs.</p>
        {ADD_ONS.map((a) => (
          <div key={a.id} className="mtp-add-on">
            <div className="mtp-section-head">
              <h3>{a.title}</h3>
              <CopyButton text={a.css} label={`Copy the ${a.title.toLowerCase()} add-on`} />
            </div>
            <p>
              {a.why} <span className="mtp-size">+{minifiedLength(a.css)} characters.</span>
            </p>
            <Code>{a.css}</Code>
          </div>
        ))}
      </section>
    </>
  );
}
