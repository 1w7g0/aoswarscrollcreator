import React from "react";

/**
 * Light formatting for warscroll text, Wahapedia style:
 *  - ALL-CAPS words (SHOOT, INFANTRY, WARD...) render as small-caps keywords
 *  - **bold** and *italic*
 *  - "- ", "• " or "* " at line start renders a bullet, "1." / "1)" a numbered item; indent 2 spaces to nest
 *  - new lines are kept
 */
const CAPS_WORD = /(\b[A-Z][A-Z'’!-]*[A-Z!](?:\s*\(\d+[+/]?\d*\))?)/g;

export function Keyword({ word }: { word: string }) {
  // The bigger first letter is a real span (not ::first-letter) so PNG export keeps it.
  return (
    <span className="kwb">
      <span className="kwbFirst">{word.charAt(0)}</span>
      {word.slice(1)}
    </span>
  );
}

function renderCaps(text: string, keyPrefix: string): React.ReactNode[] {
  const out: React.ReactNode[] = [];
  let last = 0;
  let i = 0;
  for (const m of text.matchAll(CAPS_WORD)) {
    const start = m.index ?? 0;
    if (start > last) out.push(text.slice(last, start));
    out.push(<Keyword key={`${keyPrefix}-k${i++}`} word={m[0]} />);
    last = start + m[0].length;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}

function renderInline(text: string, keyPrefix: string): React.ReactNode[] {
  const parts = text.split(/(\*\*\*[^*]+\*\*\*|\*\*[^*]+\*\*|\*[^*]+\*)/g);
  return parts.flatMap((part, idx): React.ReactNode[] => {
    const k = `${keyPrefix}-${idx}`;
    if (part.startsWith("***") && part.endsWith("***") && part.length > 6)
      return [
        <b key={k}>
          <i>{renderCaps(part.slice(3, -3), k)}</i>
        </b>,
      ];
    if (part.startsWith("**") && part.endsWith("**") && part.length > 4)
      return [<b key={k}>{renderCaps(part.slice(2, -2), k)}</b>];
    if (part.startsWith("*") && part.endsWith("*") && part.length > 2)
      return [<i key={k}>{renderCaps(part.slice(1, -1), k)}</i>];
    return renderCaps(part, k);
  });
}

// A list line: optional indent, then "-", "•", "*" or "1." / "1)", then a space.
const LIST_LINE = /^([ \t]*)(?:([-•*])|(\d+)[.)])\s+(.*)$/;

interface ListItem {
  depth: number;
  ordered: boolean;
  start: number;
  text: string;
}

/** Builds nested <ul>/<ol> from consecutive list lines; deeper-indented lines become sub-lists. */
function renderList(items: ListItem[], key: string): React.ReactNode {
  const base = items[0].depth;
  const lis: React.ReactNode[] = [];
  let i = 0;
  while (i < items.length) {
    const item = items[i++];
    const children: ListItem[] = [];
    while (i < items.length && items[i].depth > base) children.push(items[i++]);
    lis.push(
      <li key={i}>
        {renderInline(item.text, `${key}-${i}`)}
        {children.length > 0 && renderList(children, `${key}-${i}s`)}
      </li>
    );
  }
  return items[0].ordered ? (
    <ol key={key} className="wsBullets" start={items[0].start}>
      {lis}
    </ol>
  ) : (
    <ul key={key} className="wsBullets">
      {lis}
    </ul>
  );
}

export default function RichText({ text }: { text: string }) {
  if (!text) return null;
  const lines = text.split(/\r?\n/);
  const nodes: React.ReactNode[] = [];
  let items: ListItem[] = [];
  const flush = (key: string) => {
    if (items.length) {
      nodes.push(renderList(items, key));
      items = [];
    }
  };
  lines.forEach((line, i) => {
    const m = line.match(LIST_LINE);
    if (m) {
      const depth = Math.floor(m[1].replace(/\t/g, "  ").length / 2); // 2 spaces or a tab per level
      const ordered = !!m[3];
      // A new list starts when a top-level line switches between bullets and numbers.
      if (items.length && depth <= items[0].depth && items[0].ordered !== ordered) flush(`ul${i}`);
      items.push({ depth, ordered, start: ordered ? Number(m[3]) : 1, text: m[4] });
      return;
    }
    flush(`ul${i}`);
    nodes.push(<React.Fragment key={`l${i}`}>{renderInline(line, `l${i}`)}</React.Fragment>);
    if (i < lines.length - 1) nodes.push(<br key={`br${i}`} />);
  });
  flush("ulend");
  return <>{nodes}</>;
}

/** Comma-separated keywords, each rendered as a small-caps keyword. */
export function KeywordList({ items }: { items: string[] }) {
  const clean = items.map((s) => s.trim()).filter(Boolean);
  return (
    <>
      {clean.map((kw, i) => (
        <React.Fragment key={i}>
          {kw
            .toUpperCase()
            .split(/\s+/)
            .map((w, j) => {
              const paren = w.match(/^\((.+)\)$/);
              return (
                <React.Fragment key={j}>
                  {j > 0 && " "}
                  {paren ? (
                    <>
                      <span className="kwb4">(</span>
                      <span className="kwb2_">{paren[1]}</span>
                      <span className="kwb4">)</span>
                    </>
                  ) : (
                    <Keyword word={w} />
                  )}
                </React.Fragment>
              );
            })}
          {i < clean.length - 1 && ", "}
        </React.Fragment>
      ))}
    </>
  );
}
