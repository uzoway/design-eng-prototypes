"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { MotionConfig } from "motion/react";
import { Check, Copy } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CheckboxGroup, CheckboxItem } from "@/components/ui/checkbox-group";
import { Slider } from "@/components/ui/slider";
import { EDGE_ROWS, FILE_ROWS, type FileRow } from "./names";
import { referenceTruncate } from "./reference";
import { ADD_ONS, CORE_CSS, TECHNIQUE_MARKUP, minifiedLength } from "./technique";
import { useHeightMorph } from "./use-height-morph";

const MIN_WIDTH = 24;
const MAX_WIDTH = 640;
const DEFAULT_WIDTH = 300;

/* The name, the way the technique wants it: once as text, and in data-name on the two
   elements whose generated copies draw it. */
function MiddleTruncate({ name }: { name: string }) {
  return (
    <span className="mt" data-name={name}>
      <span>
        <span dir="auto" data-name={name}>
          {name}
        </span>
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
    const t = setTimeout(() => setCopied(false), 1400);
    return () => clearTimeout(t);
  }, [copied]);
  return (
    <>
      <Button
        variant="ghost"
        size="icon-compact"
        aria-label={label}
        data-copied={copied || undefined}
        className="mtp-copy"
        onClick={() => navigator.clipboard?.writeText(text).then(() => setCopied(true))}
      >
        {/* Both glyphs share one cell, so the button never resizes; one blurs into the other. */}
        <span className="mtp-swap" aria-hidden="true">
          <Copy className="mtp-swap-from" />
          <Check className="mtp-swap-to" />
        </span>
      </Button>
      <span className="mtp-sr" aria-live="polite">
        {copied ? "Copied" : ""}
      </span>
    </>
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

/* A heading with its copy button at the far end. */
function SectionHead({ id, title, level = 2, children }: { id?: string; title: string; level?: 2 | 3; children?: ReactNode }) {
  const H = level === 2 ? "h2" : "h3";
  return (
    <div className="mtp-head">
      <H id={id}>{title}</H>
      {children}
    </div>
  );
}

const VIEWS = ["Canvas reference", "Right-to-left page", "200% text"] as const;

export function MiddleTruncateProof() {
  // null until the visitor picks a width: then it follows the room the tile has.
  const [width, setWidth] = useState<number | null>(null);
  const [room, setRoom] = useState(MAX_WIDTH);
  const [views, setViews] = useState<Set<number>>(() => new Set());
  const [addOns, setAddOns] = useState<Set<number>>(() => new Set());
  const [dragging, setDragging] = useState(false);
  const tile = useRef<HTMLDivElement>(null);
  // Heights that change with the width (wrapping notes, stacking columns) morph.
  const listsOuter = useRef<HTMLDivElement>(null);
  const listsInner = useRef<HTMLDivElement>(null);
  const optionsOuter = useRef<HTMLDivElement>(null);
  const optionsInner = useRef<HTMLDivElement>(null);
  const holdLists = useHeightMorph(listsOuter, listsInner);
  useHeightMorph(optionsOuter, optionsInner, { glide: true });
  const drag = useRef<{ x: number; w: number } | null>(null);
  const reference = views.has(0);
  const rtlPage = views.has(1);
  const largeText = views.has(2);
  const toggle = (set: (f: (s: Set<number>) => Set<number>) => void, i: number) =>
    set((prev) => {
      const next = new Set(prev);
      if (next.has(i)) next.delete(i);
      else next.add(i);
      return next;
    });

  // The list can't be wider than the tile it sits on.
  useEffect(() => {
    const el = tile.current;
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
  // On a narrow screen, start short of the end so the edge has somewhere to go.
  const startWidth = Math.min(DEFAULT_WIDTH, Math.round(room * 0.82));
  const shown = Math.min(width ?? startWidth, max);
  const clamp = useCallback((w: number) => Math.round(Math.max(MIN_WIDTH, Math.min(max, w))), [max]);
  // The list is centred, so its edge moves half as far as it grows: double the pointer's travel.
  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    cancelAnimationFrame(resetFrame.current);
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = { x: e.clientX, w: shown };
    setDragging(true);
  };
  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!drag.current) return;
    const dx = (e.clientX - drag.current.x) * (rtlPage ? -2 : 2);
    setWidth(clamp(drag.current.w + dx));
  };
  // Reset glides back, so you watch the names re-cut on the way; a drag in the
  // middle of it takes over at once.
  const resetFrame = useRef(0);
  const resetWidth = () => {
    cancelAnimationFrame(resetFrame.current);
    const from = shown;
    const to = startWidth;
    if (from === to || matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setWidth(null);
      return;
    }
    const start = performance.now();
    const duration = 280;
    const step = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 4);
      setWidth(Math.round(from + (to - from) * eased));
      if (t < 1) resetFrame.current = requestAnimationFrame(step);
      else setWidth(null);
    };
    resetFrame.current = requestAnimationFrame(step);
  };
  useEffect(() => () => cancelAnimationFrame(resetFrame.current), []);
  const endDrag = () => {
    drag.current = null;
    setDragging(false);
  };

  return (
    <MotionConfig reducedMotion="user">
      {ADD_ONS.filter((_, i) => addOns.has(i)).map((a) => (
        <style key={a.id} dangerouslySetInnerHTML={{ __html: a.css }} />
      ))}

      <section className="mtp-demo" aria-label="Demo">
        <div ref={tile} className="mtp-tile" data-dragging={dragging || undefined}>
          <div
            className="mtp-stage"
            style={{ width: shown }}
            dir={rtlPage ? "rtl" : "ltr"}
            data-large={largeText || undefined}
            data-reference={reference || undefined}
          >
            <div ref={listsOuter}>
              <div ref={listsInner}>
                <FileList rows={FILE_ROWS} reference={reference} label="File names" />
                <FileList rows={EDGE_ROWS} reference={reference} label="Edge cases" />
              </div>
            </div>
            <div
              className="mtp-handle"
              aria-hidden="true"
              onPointerDown={onPointerDown}
              onPointerMove={onPointerMove}
              onPointerUp={endDrag}
              onPointerCancel={endDrag}
              onDoubleClick={resetWidth}
            />
          </div>
        </div>

        <p className="mtp-caption">
          <span data-on={!reference || undefined}>Drag the list’s edge. Double-click it to reset.</span>
          <span data-on={reference || undefined}>In grey: the same rule worked out with canvas.</span>
        </p>

        {/* The scrubber doesn't take focus when pressed, so arrow keys after a drag scrolled the
            page. Focus its thumb, without the ring (that's for the keyboard), like a native range. */}
        <div
          className="mtp-width"
          onPointerDown={(e) =>
            e.currentTarget
              .querySelector<HTMLElement>('[role="slider"]')
              ?.focus({ preventScroll: true, focusVisible: false } as FocusOptions)
          }
        >
          <Slider
            variant="scrubber"
            label="Width"
            min={MIN_WIDTH}
            max={max}
            step={1}
            value={shown}
            onChange={(v) => setWidth(Array.isArray(v) ? v[0] : v)}
            formatValue={(v) => `${v}px`}
          />
        </div>

        <div ref={optionsOuter} className="mtp-options-wrap">
          <div ref={optionsInner} className="mtp-options">
            <div>
              <h3 id="mtp-view" className="mtp-label">
                View
              </h3>
              <CheckboxGroup size="compact" checkedIndices={views} aria-labelledby="mtp-view">
                {VIEWS.map((v, i) => (
                  <CheckboxItem
                    key={v}
                    index={i}
                    label={v}
                    checked={views.has(i)}
                    onToggle={() => {
                      // The reference opens its own room, row by row; the list follows it as is.
                      if (i === 0) holdLists(450);
                      toggle(setViews, i);
                    }}
                  />
                ))}
              </CheckboxGroup>
            </div>
            <div>
              <h3 id="mtp-addons-pick" className="mtp-label">
                Add-ons
              </h3>
              <CheckboxGroup size="compact" checkedIndices={addOns} aria-labelledby="mtp-addons-pick">
                {ADD_ONS.map((a, i) => (
                  <CheckboxItem
                    key={a.id}
                    index={i}
                    label={a.title}
                    checked={addOns.has(i)}
                    onToggle={() => toggle(setAddOns, i)}
                  />
                ))}
              </CheckboxGroup>
            </div>
          </div>
        </div>
      </section>

      <section className="mtp-section" aria-labelledby="mtp-how">
        <SectionHead id="mtp-how" title="How it works" />
        <p>
          Browsers can only cut text at the end. <code>text-overflow: ellipsis</code> drops whatever comes last, and in a
          file name that’s usually the part you need: the version, the date, the extension.
        </p>
        <p>
          Here the name stays one piece of text, and CSS works out whether it fits. A hidden copy of the name is turned on
          its side with <code>writing-mode</code>, so its height is the name’s width. A size container query compares the
          two: when the box is taller than it is wide, the name is wider than the row.
        </p>
        <p>
          Only then does the visible line change. It becomes a right-to-left paragraph that starts with another copy of the
          name and a “…”, and <code>text-indent</code> sets where its first line breaks, so the second line reads start,
          “…”, end. Only that line shows. The end it keeps is about 12 characters wide by default (<code>--end</code>),
          and every cut falls between whole characters, so emoji and accents are never split.
        </p>
        <p>
          Nothing runs in JavaScript and nothing is split, so copy, find in page and screen readers get the whole name,
          and the “…” only appears when the name doesn’t fit.
        </p>
      </section>

      <section className="mtp-section" aria-labelledby="mtp-markup">
        <SectionHead id="mtp-markup" title="Markup">
          <CopyButton text={TECHNIQUE_MARKUP} label="Copy markup" />
        </SectionHead>
        <Code>{TECHNIQUE_MARKUP}</Code>
        <p>
          The name comes from one variable: once as the text that copy, find and screen readers get, and in{" "}
          <code>data-name</code> on the outer and inner spans for the CSS to draw from. Each needs its own copy, because
          Safari 18 reads <code>attr()</code> from the element that uses it. <code>dir=&quot;auto&quot;</code> keeps
          each name’s own direction.
        </p>
      </section>

      <section className="mtp-section" aria-labelledby="mtp-css">
        <SectionHead id="mtp-css" title="CSS">
          <CopyButton text={CORE_CSS} label="Copy CSS" />
        </SectionHead>
        <Code>{CORE_CSS}</Code>
        <p>
          {minifiedLength(CORE_CSS)} characters minified. Also on{" "}
          <a href="https://github.com/uzoway/css-middle-truncate">GitHub</a>, with the add-ons as files and a plain demo.
        </p>
      </section>

      <section className="mtp-section" aria-labelledby="mtp-add-ons">
        <SectionHead id="mtp-add-ons" title="Add-ons" />
        <p className="mtp-intro">Each covers one case the core leaves out. Add only what your list needs.</p>
        {ADD_ONS.map((a) => (
          <div key={a.id} className="mtp-add-on">
            <SectionHead title={a.title} level={3}>
              <CopyButton text={a.css} label={`Copy the ${a.title.toLowerCase()} add-on`} />
            </SectionHead>
            <p>
              {a.why} <span className="mtp-size">+{minifiedLength(a.css)} characters.</span>
            </p>
            <Code>{a.css}</Code>
          </div>
        ))}
      </section>

      <section className="mtp-section" aria-labelledby="mtp-support">
        <SectionHead id="mtp-support" title="Browser support" />
        <p>
          It needs size container queries, the <code>lh</code> unit and alternative text in <code>content</code> (the{" "}
          <code>/ &quot;&quot;</code> after <code>attr()</code>). By MDN’s compatibility data, that means Chrome and Edge
          109, Safari 17.4 and Firefox 128 or later. I tested it in current Chrome, Firefox and Safari, in Safari 18 on a
          Mac, and on an iPhone.
        </p>
      </section>

      <section className="mtp-section" aria-labelledby="mtp-native">
        <SectionHead id="mtp-native" title="Is there a text-overflow: middle?" />
        <p>
          Not yet. A middle ellipsis has been discussed by the CSS Working Group since 2019 (
          <a href="https://github.com/w3c/csswg-drafts/issues/3937">csswg-drafts #3937</a>), and in April 2024 the group
          resolved to start work on one in CSS Overflow Level 4. The idea is a <code>middle</code> position for{" "}
          <code>text-overflow</code>, but the syntax isn’t settled and no browser ships it.
        </p>
        <p>
          Until then, the usual way is to split the name in two, by hand or in JavaScript, and give the first half an
          ellipsis. This does it without the split.
        </p>
      </section>
    </MotionConfig>
  );
}
