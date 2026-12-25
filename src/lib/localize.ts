import type { Language } from './i18n';

/**
 * Pick the localized text for a required field, falling back to Spanish when
 * `lang !== 'en'` or when the English translation is absent or blank.
 */
export function localizeText(esValue: string, enValue: string | undefined, lang: Language): string {
  if (lang === 'en' && typeof enValue === 'string' && enValue.trim() !== '') {
    return enValue;
  }
  return esValue;
}

/**
 * Pick the localized text for an optional field, falling back to Spanish when
 * `lang !== 'en'` or when the English translation is absent or blank.
 */
export function localizeOptional(
  esValue: string | undefined,
  enValue: string | undefined,
  lang: Language
): string | undefined {
  if (lang === 'en' && typeof enValue === 'string' && enValue.trim() !== '') {
    return enValue;
  }
  return esValue;
}

const PROJECT_HEADING_TRANSLATIONS: Readonly<Record<string, string>> = Object.freeze({
  objetivo: 'Objective',
  problema: 'Problem',
  resolución: 'Resolution',
  resolucion: 'Resolution',
  'conocimientos aplicados': 'Skills applied',
  resultado: 'Result',
});

/**
 * Translate the 5 standard project template ATX headings (`Objetivo`,
 * `Problema`, `Resolución`, `Conocimientos aplicados`, `Resultado`) when
 * viewing in English, without altering fenced code blocks, commands, or proper
 * tool names.
 */
export function localizeProjectHeadings(markdown: string, lang: Language): string {
  if (lang !== 'en' || !markdown) return markdown;

  const lines = markdown.split('\n');
  let activeFence: { char: string; len: number } | null = null;

  const out = lines.map((line) => {
    const fenceMatch = line.match(/^\s*(`{3,}|~{3,})/);
    if (fenceMatch) {
      const marker = fenceMatch[1];
      if (!activeFence) {
        activeFence = { char: marker[0], len: marker.length };
      } else if (marker[0] === activeFence.char && marker.length >= activeFence.len) {
        activeFence = null;
      }
      return line;
    }

    if (activeFence) return line;

    const headingMatch = line.match(/^(\s*#{1,6}\s+)(.+?)(\s*)$/);
    if (!headingMatch) return line;

    const [, prefix, rawTitle, suffix] = headingMatch;
    const translated = PROJECT_HEADING_TRANSLATIONS[rawTitle.trim().toLowerCase()];
    return translated ? `${prefix}${translated}${suffix}` : line;
  });

  return out.join('\n');
}
