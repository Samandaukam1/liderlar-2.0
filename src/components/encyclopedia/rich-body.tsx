import Image from "next/image";
import { Fragment } from "react";
import { parseRichText, type RichInline } from "@/lib/articles/rich-text";

/** Tashkilot maqolasi. Tahlilchi Liderlar.uz niki bilan bitta, ko'rinish — tashkilot uslubida. HTML talqin qilinmaydi. */
export function RichBody({ content }: { content: string }) {
  return (
    <div className="e-rich">
      {parseRichText(content).map((block, i) => {
        switch (block.type) {
          case "heading": return block.level === 2 ? <h2 key={i}><Inline nodes={block.children} /></h2> : <h3 key={i}><Inline nodes={block.children} /></h3>;
          case "quote": return <blockquote key={i}><Inline nodes={block.children} /></blockquote>;
          case "list": return <ul key={i} className="e-list">{block.items.map((item, j) => <li key={j}><Inline nodes={item} /></li>)}</ul>;
          case "image": return block.url ? <figure key={i}><Image src={block.url} alt={block.alt} width={1600} height={1200} unoptimized />{block.caption && <figcaption>{block.caption}</figcaption>}</figure> : null;
          case "table": return (
            <div key={i} className="e-scroll" tabIndex={0} role="region" aria-label="Jadval, yon tomonga suriladi">
              <table><thead><tr>{block.headers.map((cell, j) => <th key={j} scope="col"><Inline nodes={cell} /></th>)}</tr></thead><tbody>{block.rows.map((row, r) => <tr key={r}>{row.map((cell, j) => <td key={j}><Inline nodes={cell} /></td>)}</tr>)}</tbody></table>
            </div>
          );
          default: return <p key={i}><Inline nodes={block.children} /></p>;
        }
      })}
    </div>
  );
}

function Inline({ nodes }: { nodes: readonly RichInline[] }) {
  return <>{nodes.map((node, i) => {
    let el: React.ReactNode = node.text;
    if (node.italic) el = <em>{el}</em>;
    if (node.bold) el = <strong>{el}</strong>;
    if (node.href) el = <a href={node.href} target="_blank" rel="noopener noreferrer nofollow ugc">{el}</a>;
    return <Fragment key={i}>{el}</Fragment>;
  })}</>;
}
