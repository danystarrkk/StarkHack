import React from 'react';
import type { TocHeading } from './MarkdownRenderer';

interface TocListProps {
  headings: TocHeading[];
  activeHeadingId: string;
  onSelect: (id: string) => void;
}

export const TocList: React.FC<TocListProps> = ({ headings, activeHeadingId, onSelect }) => {
  if (headings.length === 0) return null;

  // Normalize relative depth against the document's top heading level (clamped at 2):
  // - Projects start at h2 -> h2=0 (primary), h3=1 (subtitle), h4+=2 (deep)
  // - Writeups start at h1 -> h1=0 (primary), h2=1 (subtitle), h3+=2 (deep)
  const baseLevel = Math.min(2, ...headings.map((h) => h.level));

  return (
    <ul className="border-l border-[#232A36] flex flex-col">
      {headings.map((h, idx) => {
        const depth = Math.min(2, Math.max(0, h.level - baseLevel));
        const isActive = h.id === activeHeadingId;
        const isPrimary = depth === 0;
        const isSub = depth === 1;

        const itemClass = isPrimary && idx > 0 ? 'mt-2.5' : undefined;

        let buttonClass: string;
        if (isPrimary) {
          buttonClass = `relative w-full text-left block pl-3 py-1 text-[13.5px] leading-[19px] transition-colors duration-[120ms] ease-out cursor-pointer ${
            isActive
              ? 'text-[#60A7BF] font-semibold'
              : 'font-medium text-[#CBD5E1] hover:text-[#EAECEF]'
          }`;
        } else if (isSub) {
          buttonClass = `relative w-full text-left flex items-start gap-1.5 pl-6 py-0.5 text-[12px] leading-[18px] transition-colors duration-[120ms] ease-out cursor-pointer ${
            isActive
              ? 'text-[#60A7BF] font-medium'
              : 'font-normal text-[#778191] hover:text-[#CBD5E1]'
          }`;
        } else {
          buttonClass = `relative w-full text-left flex items-start gap-1.5 pl-9 py-0.5 text-[11.5px] leading-[17px] transition-colors duration-[120ms] ease-out cursor-pointer ${
            isActive
              ? 'text-[#60A7BF] font-medium'
              : 'font-normal text-[#647082] hover:text-[#CBD5E1]'
          }`;
        }

        return (
          <li key={h.id} data-level={h.level} className={itemClass}>
            <button type="button" onClick={() => onSelect(h.id)} className={buttonClass}>
              {isPrimary && isActive && (
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute -left-px top-1 bottom-1 w-[2px] rounded-full bg-[#60A7BF]"
                />
              )}
              {!isPrimary && (
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute left-3 top-0 bottom-0 border-l border-[#232A36]"
                />
              )}
              {isSub && (
                <span
                  aria-hidden="true"
                  className={`mt-[8px] w-1.5 h-px shrink-0 transition-colors duration-[120ms] ${
                    isActive ? 'bg-[#60A7BF]' : 'bg-[#232A36]'
                  }`}
                />
              )}
              {depth >= 2 && (
                <span
                  aria-hidden="true"
                  className={`mt-[6.5px] w-1 h-1 rounded-full shrink-0 transition-colors duration-[120ms] ${
                    isActive ? 'bg-[#60A7BF]' : 'bg-[#232A36]'
                  }`}
                />
              )}
              <span className="min-w-0 break-words">{h.cleanText}</span>
            </button>
          </li>
        );
      })}
    </ul>
  );
};
