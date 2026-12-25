import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  Copy,
  Check,
  Info,
  AlertTriangle,
  Lightbulb,
  AlertOctagon,
  Maximize2,
  ExternalLink,
} from 'lucide-react';
import { isSafeUrl } from '../../lib/url-safety.js';
import { useI18n } from '../app/i18n';

export interface TocHeading {
  id: string;
  level: 1 | 2 | 3 | 4 | 5 | 6;
  text: string;
  cleanText: string;
}

interface MarkdownRendererProps {
  content: string;
  onHeadingsExtracted?: (headings: TocHeading[]) => void;
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^\w\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-');
}

function registerHeadingAnchor(
  rawText: string,
  ordinal: number,
  seenIds: Set<string>
): { id: string; cleanText: string } {
  const cleanText = rawText.replace(/[*_~`]/g, '');
  const baseId = slugify(cleanText) || `heading-${ordinal}`;
  let id = baseId;
  let counter = 1;
  while (seenIds.has(id)) {
    id = `${baseId}-${counter++}`;
  }
  seenIds.add(id);
  return { id, cleanText };
}

export function extractHeadingsFromMarkdown(markdown: string): TocHeading[] {
  const lines = markdown.split('\n');
  const headings: TocHeading[] = [];
  const seenIds = new Set<string>();
  let inFence = false;

  for (const line of lines) {
    const trimmed = line.trim();
    if (trimmed.startsWith('```') || trimmed.startsWith('~~~')) {
      inFence = !inFence;
      continue;
    }
    if (inFence) continue;
    const headingMatch = trimmed.match(/^(#{1,6})\s+(.+)$/);
    if (headingMatch) {
      const level = headingMatch[1].length as 1 | 2 | 3 | 4 | 5 | 6;
      const rawText = headingMatch[2].trim();
      const { id, cleanText } = registerHeadingAnchor(rawText, headings.length + 1, seenIds);

      headings.push({
        id,
        level,
        text: rawText,
        cleanText,
      });
    }
  }

  return headings;
}

export const MarkdownRenderer: React.FC<MarkdownRendererProps> = ({ content }) => {
  const { ui } = useI18n();
  const [copiedCodeId, setCopiedCodeId] = useState<string | null>(null);
  const [zoomedImage, setZoomedImage] = useState<{
    src: string;
    alt: string;
  } | null>(null);

  useEffect(() => {
    if (!zoomedImage) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setZoomedImage(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [zoomedImage]);

  const copyToClipboard = (text: string, id: string) => {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).catch(() => {});
    }
    setCopiedCodeId(id);
    window.setTimeout(() => setCopiedCodeId(null), 1800);
  };

  const renderInlineFormatted = (text: string): React.ReactNode => {
    const regex =
      /(`[^`]+`|\*\*[^*]+\*\*|\*[^*]+\*|<u>.*?<\/u>|__[^_]+__|~~[^~]+~~|\[[^\]]+\]\([^)]+\))/g;
    const parts = text.split(regex);

    return parts.map((part, index) => {
      if (!part) return null;

      if (part.startsWith('`') && part.endsWith('`') && part.length > 1) {
        return (
          <code
            key={index}
            className="font-mono text-[12px] px-1.5 py-0.5 rounded-[6px] bg-[#13171F] border border-[#232A36] text-[#60A7BF]"
          >
            {part.slice(1, -1)}
          </code>
        );
      }

      if (part.startsWith('**') && part.endsWith('**') && part.length > 3) {
        return (
          <strong key={index} className="font-semibold text-[#EAECEF]">
            {part.slice(2, -2)}
          </strong>
        );
      }

      if (part.startsWith('<u>') && part.endsWith('</u>') && part.length > 6) {
        return (
          <span
            key={index}
            className="underline decoration-[#60A7BF] decoration-2 underline-offset-4 text-[#EAECEF] font-medium"
          >
            {part.slice(3, -4)}
          </span>
        );
      }

      if (part.startsWith('__') && part.endsWith('__') && part.length > 3) {
        return (
          <span
            key={index}
            className="underline decoration-[#60A7BF] decoration-2 underline-offset-4 text-[#EAECEF] font-medium"
          >
            {part.slice(2, -2)}
          </span>
        );
      }

      if (part.startsWith('*') && part.endsWith('*') && part.length > 2) {
        return (
          <em key={index} className="italic text-[#EAECEF]/90">
            {part.slice(1, -1)}
          </em>
        );
      }

      if (part.startsWith('~~') && part.endsWith('~~') && part.length > 3) {
        return (
          <span key={index} className="line-through text-[#778191]">
            {part.slice(2, -2)}
          </span>
        );
      }

      const linkMatch = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
      if (linkMatch) {
        if (!isSafeUrl(linkMatch[2])) {
          return (
            <span key={index} className="text-[#94A0B2]">
              {linkMatch[1]}
            </span>
          );
        }
        return (
          <a
            key={index}
            href={linkMatch[2]}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 font-medium text-[#60A7BF] underline decoration-[#60A7BF]/45 underline-offset-4 hover:text-[#B5EBFF] hover:decoration-[#60A7BF] transition-colors duration-[120ms] ease-out"
          >
            <span>{linkMatch[1]}</span>
            <ExternalLink className="h-3 w-3 inline-block" aria-hidden="true" />
          </a>
        );
      }

      return <span key={index}>{part}</span>;
    });
  };

  const lines = content.split('\n');
  const renderedElements: React.ReactNode[] = [];
  const seenHeadingIds = new Set<string>();
  let headingCount = 0;

  let i = 0;
  while (i < lines.length) {
    const line = lines[i];
    const trimmed = line.trim();

    // 1. Code blocks
    if (trimmed.startsWith('```') || trimmed.startsWith('~~~')) {
      const langHeader = trimmed.slice(3).trim();
      const codeLines: string[] = [];
      i++;
      while (
        i < lines.length &&
        !lines[i].trim().startsWith('```') &&
        !lines[i].trim().startsWith('~~~')
      ) {
        codeLines.push(lines[i]);
        i++;
      }
      i++;

      const codeString = codeLines.join('\n');
      const blockId = `code-block-${renderedElements.length}`;

      let codeLang = langHeader || 'bash';
      let filename = '';
      if (codeLang.includes(':')) {
        const parts = codeLang.split(':');
        codeLang = parts[0];
        filename = parts[1];
      } else if (codeLang.includes('//')) {
        const parts = codeLang.split('//');
        codeLang = parts[0].trim();
        filename = parts[1].trim();
      }

      const isTerminal = ['bash', 'sh', 'zsh', 'terminal', 'shell', 'console'].includes(
        codeLang.toLowerCase()
      );

      renderedElements.push(
        <div
          key={`block-${blockId}`}
          className="my-5 overflow-hidden rounded-[8px] border border-[#232A36]/75 bg-[#090C10]"
        >
          {/* Matte console top bar */}
          <div className="flex items-center justify-between border-b border-[#232A36] bg-[#13171F] px-4 py-2">
            <div className="flex items-center gap-2.5">
              <span className="h-2 w-2 rounded-full bg-[#60A7BF]/70" aria-hidden="true" />
              <div className="flex items-center gap-2 font-mono text-[12px] text-[#94A0B2]">
                <span className="text-[#EAECEF] font-medium">{codeLang.toLowerCase()}</span>
                {filename && <span className="text-[#778191]">· {filename}</span>}
              </div>
            </div>

            <button
              type="button"
              onClick={() => copyToClipboard(codeString, blockId)}
              className="inline-flex items-center gap-1.5 rounded-[6px] border border-[#232A36] bg-[#1A202B]/70 px-2.5 py-1 font-mono text-[11px] text-[#94A0B2] transition-colors duration-[120ms] ease-out hover:border-[#60A7BF]/45 hover:bg-[#1A202B] hover:text-[#EAECEF] cursor-pointer"
              title={ui.markdown.copyTitle}
            >
              {copiedCodeId === blockId ? (
                <>
                  <Check className="h-3 w-3 text-[#7BB07E]" aria-hidden="true" />
                  <span className="text-[#7BB07E] font-medium">{ui.markdown.copied}</span>
                </>
              ) : (
                <>
                  <Copy className="h-3 w-3 text-[#60A7BF]" aria-hidden="true" />
                  <span>{ui.markdown.copy}</span>
                </>
              )}
            </button>
          </div>

          <div className="relative overflow-x-auto p-4 font-mono text-[12.5px] leading-[1.65] terminal-scrollbar">
            <pre className="text-[#EAECEF]">
              {codeLines.map((cLine, cIdx) => (
                <div
                  key={cIdx}
                  className="flex hover:bg-[#1A202B]/40 -mx-2 px-2 rounded-[4px]"
                >
                  <span className="w-8 select-none text-[11px] text-[#778191]/60 text-right pr-3 font-mono tabular-nums">
                    {cIdx + 1}
                  </span>
                  <span
                    className={
                      cLine.startsWith('#') || cLine.startsWith('//')
                        ? 'text-[#778191] italic'
                        : cLine.startsWith('[+]') ||
                          cLine.includes('PWNED') ||
                          cLine.includes('SUCCESS')
                        ? 'text-[#7BB07E] font-medium'
                        : cLine.startsWith('[-]') ||
                          cLine.includes('ERROR') ||
                          cLine.includes('FAILED')
                        ? 'text-[#C87F84]'
                        : cLine.startsWith('[*]') || cLine.includes('INFO')
                        ? 'text-[#C8A96A]'
                        : isTerminal && (cLine.startsWith('$ ') || cLine.startsWith('# '))
                        ? 'text-[#60A7BF] font-medium'
                        : 'text-[#EAECEF]'
                    }
                  >
                    {cLine}
                  </span>
                </div>
              ))}
            </pre>
          </div>
        </div>
      );
      continue;
    }

    // 2. Headings
    const headingMatch = trimmed.match(/^(#{1,6})\s+(.+)$/);
    if (headingMatch) {
      const level = headingMatch[1].length as 1 | 2 | 3 | 4 | 5 | 6;
      const text = headingMatch[2].trim();
      const { id: headingId } = registerHeadingAnchor(text, headingCount + 1, seenHeadingIds);
      headingCount += 1;

      const headingClassesByLevel: Record<number, string> = {
        1: 'text-[#EAECEF] text-[26px] md:text-[30px] leading-[34px] font-semibold tracking-[-0.4px] border-b border-[#232A36] pb-3 pt-6 mt-8',
        2: 'text-[#EAECEF] text-[22px] md:text-[24px] leading-[30px] font-semibold tracking-[-0.25px] border-b border-[#232A36]/70 pb-2.5 pt-5 mt-7',
        3: 'text-[#EAECEF] text-[18px] md:text-[20px] leading-[26px] font-semibold tracking-[-0.15px] pt-4 mt-6',
        4: 'text-[#60A7BF] text-[16px] leading-[24px] font-semibold pt-3 mt-5',
        5: 'text-[#EAECEF]/90 text-[15px] leading-[22px] font-medium pt-2 mt-4',
        6: 'text-[#94A0B2] text-[13px] leading-[20px] font-mono uppercase tracking-wider pt-2 mt-3',
      };

      const headingClasses =
        renderedElements.length === 0
          ? headingClassesByLevel[level].replace(/\b(?:mt|pt)-\d+\b\s*/g, '')
          : headingClassesByLevel[level];

      renderedElements.push(
        <div
          key={`heading-${headingId}-${renderedElements.length}`}
          id={headingId}
          className="scroll-mt-24"
        >
          <h2 className={headingClasses}>{renderInlineFormatted(text)}</h2>
        </div>
      );
      i++;
      continue;
    }

    // 3. Callouts & blockquotes
    if (trimmed.startsWith('>')) {
      const calloutLines: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith('>')) {
        calloutLines.push(lines[i].trim().replace(/^>\s?/, ''));
        i++;
      }

      const firstLine = calloutLines[0] || '';
      let calloutType: 'note' | 'warning' | 'tip' | 'danger' | 'quote' = 'quote';
      let title = '';
      let remainingContent = calloutLines;

      const calloutMatch = firstLine.match(
        /^\[!(NOTE|INFO|WARNING|ALERTA|TIP|CONSEJO|DANGER|CRITICAL|CRÍTICO)\](?:\s+(.*))?$/i
      );
      if (calloutMatch) {
        const typeStr = calloutMatch[1].toUpperCase();
        if (['NOTE', 'INFO'].includes(typeStr)) calloutType = 'note';
        else if (['WARNING', 'ALERTA'].includes(typeStr)) calloutType = 'warning';
        else if (['TIP', 'CONSEJO'].includes(typeStr)) calloutType = 'tip';
        else if (['DANGER', 'CRITICAL', 'CRÍTICO'].includes(typeStr)) calloutType = 'danger';

        title =
          calloutMatch[2] ||
          (calloutType === 'note'
            ? ui.markdown.calloutNote
            : calloutType === 'warning'
            ? ui.markdown.calloutWarning
            : calloutType === 'tip'
            ? ui.markdown.calloutTip
            : ui.markdown.calloutDanger);
        remainingContent = calloutLines.slice(1);
      }

      const calloutStyles = {
        note: {
          border: 'border-l-[#60A7BF]',
          icon: <Info className="h-4 w-4 text-[#60A7BF] shrink-0" aria-hidden="true" />,
          titleColor: 'text-[#60A7BF]',
        },
        warning: {
          border: 'border-l-[#C8A96A]',
          icon: <AlertTriangle className="h-4 w-4 text-[#C8A96A] shrink-0" aria-hidden="true" />,
          titleColor: 'text-[#C8A96A]',
        },
        tip: {
          border: 'border-l-[#7BB07E]',
          icon: <Lightbulb className="h-4 w-4 text-[#7BB07E] shrink-0" aria-hidden="true" />,
          titleColor: 'text-[#7BB07E]',
        },
        danger: {
          border: 'border-l-[#C87F84]',
          icon: <AlertOctagon className="h-4 w-4 text-[#C87F84] shrink-0" aria-hidden="true" />,
          titleColor: 'text-[#C87F84]',
        },
        quote: {
          border: 'border-l-[#232A36]',
          icon: null,
          titleColor: 'text-[#94A0B2]',
        },
      };

      const style = calloutStyles[calloutType];

      renderedElements.push(
        <aside
          key={`callout-${renderedElements.length}`}
          className={`my-5 rounded-[8px] border border-[#232A36]/55 border-l-[3px] ${style.border} matte-aluminum p-5 flex flex-col gap-1.5`}
        >
          {title && (
            <div className={`flex items-center gap-1.5 font-mono text-[12px] font-medium tracking-wider uppercase ${style.titleColor}`}>
              {style.icon}
              <span>{title}</span>
            </div>
          )}
          <div className="space-y-1.5 text-[14px] leading-[22px] crisp-body text-pretty">
            {remainingContent.map((rLine, rIdx) => (
              <p key={rIdx}>{renderInlineFormatted(rLine)}</p>
            ))}
          </div>
        </aside>
      );
      continue;
    }

    // 4. Images
    const imageMatch = trimmed.match(/^!\[([^\]]*)\]\(([^)\s]+)(?:\s+"([^"]+)")?\)$/);
    if (imageMatch) {
      const alt = imageMatch[1];
      const src = imageMatch[2];

      if (!isSafeUrl(src)) {
        renderedElements.push(
          <p
            key={`img-blocked-${renderedElements.length}`}
            className="my-4 font-mono text-[12px] crisp-meta"
          >
            {ui.markdown.blockedImage}
          </p>
        );
        i++;
        continue;
      }

      renderedElements.push(
        <figure
          key={`img-${renderedElements.length}`}
          className="group/img relative my-6 overflow-hidden rounded-[8px] border border-[#232A36]/55 bg-[#090C10] transition-colors duration-[120ms] ease-out hover:border-[#60A7BF]/45"
        >
          <img
            src={src}
            alt={alt}
            onClick={() => setZoomedImage({ src, alt })}
            className="block max-h-[480px] w-full cursor-zoom-in object-contain transition-transform duration-300 ease-out group-hover/img:scale-[1.01]"
            loading="lazy"
          />
          <span className="pointer-events-none absolute bottom-2 left-2 rounded-[6px] bg-[#0C0F14]/85 px-2 py-0.5 font-mono text-[10px] tracking-wider crisp-meta opacity-0 transition-opacity group-hover/img:opacity-100">
            {ui.markdown.captureLabel}
          </span>
          <button
            type="button"
            onClick={() => setZoomedImage({ src, alt })}
            className="absolute right-2 top-2 inline-flex items-center gap-1 rounded-[6px] border border-[#232A36] bg-[#0C0F14]/85 px-2 py-1 font-mono text-[10px] crisp-meta opacity-0 transition-all duration-[120ms] ease-out hover:border-[#60A7BF]/50 hover:text-[#EAECEF] group-hover/img:opacity-100 cursor-pointer"
            title={ui.markdown.zoomImage}
          >
            <Maximize2 className="h-3 w-3" aria-hidden="true" />
            <span>ZOOM</span>
          </button>
        </figure>
      );
      i++;
      continue;
    }

    // 5. Tables
    if (trimmed.startsWith('|')) {
      const tableLines: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith('|')) {
        tableLines.push(lines[i].trim());
        i++;
      }

      if (tableLines.length >= 2) {
        const headerRow = tableLines[0]
          .split('|')
          .slice(1, -1)
          .map((c) => c.trim());
        const bodyRows = tableLines.slice(2).map((rowStr) =>
          rowStr
            .split('|')
            .slice(1, -1)
            .map((c) => c.trim())
        );

        renderedElements.push(
          <div
            key={`table-${renderedElements.length}`}
            className="my-5 overflow-x-auto rounded-[8px] border border-[#232A36]/75 bg-[#090C10]"
          >
            <table className="w-full text-left font-mono text-[12px]">
              <thead className="border-b border-[#232A36] bg-[#13171F] text-[#EAECEF]">
                <tr>
                  {headerRow.map((th, thIdx) => (
                    <th
                      key={thIdx}
                      className="px-4 py-3 font-medium uppercase tracking-wider text-[11px]"
                    >
                      {renderInlineFormatted(th)}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-[#232A36]/60">
                {bodyRows.map((row, rIdx) => (
                  <tr key={rIdx} className="hover:bg-[#1A202B]/50 transition-colors">
                    {row.map((cell, cIdx) => (
                      <td key={cIdx} className="px-4 py-2.5 text-[#94A0B2]">
                        {renderInlineFormatted(cell)}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        );
        continue;
      }
    }

    // 6. Checklists
    const taskMatch = trimmed.match(/^-\s+\[([ xX])\]\s+(.+)$/);
    if (taskMatch) {
      const isChecked = taskMatch[1].toLowerCase() === 'x';
      const text = taskMatch[2];

      renderedElements.push(
        <div
          key={`task-${renderedElements.length}`}
          className="my-1.5 flex items-center gap-3 rounded-[6px] border border-[#232A36]/60 bg-[#13171F] px-3.5 py-2 text-[14px]"
        >
          <div
            className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-[4px] border ${
              isChecked
                ? 'border-[#7BB07E] bg-[#7BB07E]/15 text-[#7BB07E]'
                : 'border-[#232A36] bg-[#090C10] text-transparent'
            }`}
          >
            {isChecked && <Check className="h-3 w-3" aria-hidden="true" />}
          </div>
          <span
            className={
              isChecked ? 'text-[#EAECEF] line-through decoration-[#7BB07E]/45' : 'text-[#94A0B2]'
            }
          >
            {renderInlineFormatted(text)}
          </span>
        </div>
      );
      i++;
      continue;
    }

    // 7. Bullet lists
    if (trimmed.startsWith('- ') || trimmed.startsWith('* ')) {
      const listItems: string[] = [];
      while (
        i < lines.length &&
        (lines[i].trim().startsWith('- ') || lines[i].trim().startsWith('* ')) &&
        !lines[i].trim().match(/^-\s+\[([ xX])\]/)
      ) {
        listItems.push(lines[i].trim().slice(2));
        i++;
      }

      renderedElements.push(
        <ul
          key={`list-${renderedElements.length}`}
          className="my-4 space-y-2 text-[15px] md:text-[16px] leading-[26px] crisp-body prose-reading"
        >
          {listItems.map((item, idx) => (
            <li key={idx} className="flex items-start gap-2.5">
              <span className="text-[#60A7BF] select-none mt-0.5 font-mono">›</span>
              <div className="flex-1">{renderInlineFormatted(item)}</div>
            </li>
          ))}
        </ul>
      );
      continue;
    }

    // 8. Numbered lists
    const numMatch = trimmed.match(/^(\d+)\.\s+(.+)$/);
    if (numMatch) {
      const numberedItems: { num: string; text: string }[] = [];
      while (i < lines.length && lines[i].trim().match(/^(\d+)\.\s+(.+)$/)) {
        const m = lines[i].trim().match(/^(\d+)\.\s+(.+)$/)!;
        numberedItems.push({ num: m[1], text: m[2] });
        i++;
      }

      renderedElements.push(
        <ol
          key={`ol-${renderedElements.length}`}
          className="my-4 space-y-2.5 text-[15px] md:text-[16px] leading-[26px] crisp-body prose-reading"
        >
          {numberedItems.map((item, idx) => (
            <li key={idx} className="flex items-start gap-3">
              <span className="rounded-[6px] border border-[#232A36] bg-[#13171F] px-1.5 py-0.5 font-mono text-[11px] font-medium text-[#60A7BF] select-none shrink-0 mt-0.5 tabular-nums">
                {item.num.padStart(2, '0')}
              </span>
              <div className="flex-1">{renderInlineFormatted(item.text)}</div>
            </li>
          ))}
        </ol>
      );
      continue;
    }

    // 9. Horizontal Rule
    if (trimmed === '---' || trimmed === '***' || trimmed === '___') {
      renderedElements.push(
        <hr key={`hr-${renderedElements.length}`} className="my-8 border-0 border-t border-[#232A36]" />
      );
      i++;
      continue;
    }

    // 10. Empty lines
    if (trimmed === '') {
      i++;
      continue;
    }

    // 11. Regular paragraph
    renderedElements.push(
      <p
        key={`p-${renderedElements.length}`}
        className="my-3.5 text-[15px] md:text-[16px] leading-[26px] crisp-body prose-reading text-pretty"
      >
        {renderInlineFormatted(trimmed)}
      </p>
    );
    i++;
  }

  return (
    <div className="markdown-prose space-y-2 selection:bg-[#60A7BF]/25 selection:text-[#EAECEF]">
      {renderedElements}

      {zoomedImage &&
        createPortal(
          <div
            onClick={() => setZoomedImage(null)}
            className="fixed inset-0 z-[100] flex items-center justify-center bg-[#0C0F14]/92 p-3 sm:p-4 backdrop-blur-md"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="relative flex max-h-[92vh] max-w-[95vw] flex-col items-end rounded-[12px] border border-[#232A36] matte-aluminum p-2.5 sm:p-3 shadow-[0_18px_46px_-16px_rgba(0,0,0,0.6)]"
            >
              <div className="mb-2 flex w-full justify-end">
                <button
                  type="button"
                  onClick={() => setZoomedImage(null)}
                  className="rounded-[6px] border border-[#232A36] bg-[#1A202B] px-2.5 py-1 font-mono text-[11px] crisp-meta crisp-hover hover:border-[#60A7BF]/45 transition-colors duration-[120ms] ease-out cursor-pointer"
                >
                  {ui.markdown.closeLightbox}
                </button>
              </div>
              <img
                src={zoomedImage.src}
                alt={zoomedImage.alt}
                className="block h-auto w-auto max-h-[85vh] max-w-full rounded-[6px] object-contain"
              />
            </div>
          </div>,
          document.body
        )}
    </div>
  );
};
