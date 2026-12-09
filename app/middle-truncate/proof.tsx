"use client";

import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { EDGE_ROWS, TWEET_ROWS, type FileRow } from "./names";
import { referenceTruncate } from "./reference";
import { ADD_ONS, LEAN_CSS, TECHNIQUE_MARKUP, WES_CSS, minifiedLength } from "./technique";

type Compare = "none" | "reference" | "wes";

const MIN_WIDTH = 24;
const MAX_WIDTH = 640;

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

/* Wes Bos's split: the last 12 characters in their own span. */
function WesTruncate({ name }: { name: string }) {
  const chars = [...new Intl.Segmenter().segment(name)].map((s) => s.segment);
  const cut = Math.max(0, chars.length - 12);
  return (
    <p className="wes">
      <span>{chars.slice(0, cut).join("")}</span>
      <span>{chars.slice(cut).join("")}</span>
    </p>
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

function FileList({ rows, compare, label }: { rows: FileRow[]; compare: Compare; label: string }) {
  return (
    <ul className="mtp-list" aria-label={label}>
      {rows.map((row) => (
        <li key={row.name} className={row.listClass ? `mtp-row ${row.listClass}` : "mtp-row"}>
          <FileIcon kind={row.kind} />
          <div className="mtp-names">
            <MiddleTruncate name={row.name} />
            {compare === "reference" && <ReferenceTruncate name={row.name} />}
            {compare === "wes" && <WesTruncate name={row.name} />}
          </div>
          <span className="mtp-date">{row.date}</span>
          {row.note && <span className="mtp-note">{row.note}</span>}
        </li>
      ))}
    </ul>
  );
}

function CopyButton({ text, label, name }: { text: string; label: string; name?: string }) {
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
      aria-label={name}
      onClick={() => navigator.clipboard?.writeText(text).then(() => setCopied(true))}
    >
      <span aria-live="polite">{copied ? "Copied" : label}</span>
    </button>
  );
}

export function MiddleTruncateProof() {
  const [width, setWidth] = useState(360);
  const [compare, setCompare] = useState<Compare>("none");
  const [rtlPage, setRtlPage] = useState(false);
  const [largeText, setLargeText] = useState(false);
  const [dark, setDark] = useState(false);
  const [addOns, setAddOns] = useState<string[]>([]);
  const toggleAddOn = (id: string, on: boolean) =>
    setAddOns((prev) => (on ? [...prev, id] : prev.filter((x) => x !== id)));
  const stage = useRef<HTMLDivElement>(null);
  const widthId = useId();

  // Dragging the stage's corner resizes it; keep the slider in step.
  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    const observer = new ResizeObserver(() => {
      const w = Math.round(el.getBoundingClientRect().width);
      setWidth((prev) => (Math.abs(prev - w) >= 1 ? w : prev));
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <>
      {ADD_ONS.filter((a) => addOns.includes(a.id)).map((a) => (
        <style key={a.id} dangerouslySetInnerHTML={{ __html: a.css }} />
      ))}
      <section className="mtp-controls" aria-label="Demo controls">
        <div className="mtp-control">
          <label htmlFor={widthId}>Width</label>
          <input
            id={widthId}
            type="range"
            min={MIN_WIDTH}
            max={MAX_WIDTH}
            value={width}
            onChange={(e) => setWidth(Number(e.target.value))}
          />
          <output htmlFor={widthId}>{width}px</output>
        </div>
        <fieldset className="mtp-control mtp-segmented">
          <legend>Compare with</legend>
          {(
            [
              ["none", "Nothing"],
              ["reference", "JS reference"],
              ["wes", "Wes Bos’s tip"],
            ] as const
          ).map(([value, text]) => (
            <label key={value}>
              <input
                type="radio"
                name="compare"
                value={value}
                checked={compare === value}
                onChange={() => setCompare(value)}
              />
              <span>{text}</span>
            </label>
          ))}
        </fieldset>
        <fieldset className="mtp-control mtp-toggles">
          <legend>Conditions</legend>
          <label>
            <input type="checkbox" checked={rtlPage} onChange={(e) => setRtlPage(e.target.checked)} />
            <span>Right-to-left page</span>
          </label>
          <label>
            <input type="checkbox" checked={largeText} onChange={(e) => setLargeText(e.target.checked)} />
            <span>200% text</span>
          </label>
          <label>
            <input type="checkbox" checked={dark} onChange={(e) => setDark(e.target.checked)} />
            <span>Dark rows</span>
          </label>
        </fieldset>
        <fieldset className="mtp-control mtp-toggles">
          <legend>Add-ons</legend>
          {ADD_ONS.map((a) => (
            <label key={a.id}>
              <input
                type="checkbox"
                checked={addOns.includes(a.id)}
                onChange={(e) => toggleAddOn(a.id, e.target.checked)}
              />
              <span>{a.title}</span>
            </label>
          ))}
        </fieldset>
      </section>

      {compare !== "none" && (
        <p className="mtp-legend">
          Each name shows the CSS first, then {compare === "reference" ? "the canvas reference in grey" : "Wes Bos’s tip in grey"}.
        </p>
      )}

      <div className="mtp-demo">
      <div
        ref={stage}
        className="mtp-stage"
        style={{ width }}
        dir={rtlPage ? "rtl" : "ltr"}
        data-large={largeText || undefined}
        data-dark={dark || undefined}
        data-compare={compare}
      >
        <FileList rows={TWEET_ROWS} compare={compare} label="From the tweet" />
        <FileList rows={EDGE_ROWS} compare={compare} label="Edge cases" />
      </div>
      <p className="mtp-hint">Drag the stage’s bottom corner, or use the slider.</p>
      </div>

      <section className="mtp-code" aria-labelledby="mtp-markup">
        <div className="mtp-code-head">
          <h2 id="mtp-markup">Markup</h2>
          <CopyButton text={TECHNIQUE_MARKUP} label="Copy markup" />
        </div>
        <pre>
          <code>{TECHNIQUE_MARKUP}</code>
        </pre>
        <p>
          The name goes in twice from the same variable: once as the text that copy, find and screen readers get, once
          in <code>data-name</code> for the CSS to draw from. <code>dir=&quot;auto&quot;</code> keeps each name’s own
          direction, so punctuation at either end stays where it belongs.
        </p>
      </section>

      <section className="mtp-code" aria-labelledby="mtp-css">
        <div className="mtp-code-head">
          <h2 id="mtp-css">CSS</h2>
          <CopyButton text={LEAN_CSS} label="Copy CSS" />
        </div>
        <pre>
          <code>{LEAN_CSS}</code>
        </pre>
        <p>
          {minifiedLength(LEAN_CSS)} characters minified. Wes Bos’s tip is {minifiedLength(WES_CSS)}, plus the code
          that splits every name in two before the page loads.
        </p>
      </section>

      <section className="mtp-code" aria-labelledby="mtp-add-ons">
        <h2 id="mtp-add-ons">Add-ons</h2>
        <p className="mtp-code-intro">
          Each one covers a case the lean version doesn’t. Add only what your list needs; try them with the
          toggles above.
        </p>
        {ADD_ONS.map((a) => (
          <div key={a.id} className="mtp-add-on">
            <div className="mtp-code-head">
              <h3 id={`mtp-add-on-${a.id}`}>{a.title}</h3>
              <CopyButton text={a.css} label="Copy" name={`Copy the ${a.title.toLowerCase()} add-on`} />
            </div>
            <p>
              {a.why} <span className="mtp-size">+{minifiedLength(a.css)} characters.</span>
            </p>
            <pre>
              <code>{a.css}</code>
            </pre>
          </div>
        ))}
      </section>
    </>
  );
}
