import React from 'react';
import { ExternalLink, Mail, Terminal } from 'lucide-react';

export type SocialIconName =
  | 'github'
  | 'linkedin'
  | 'email'
  | 'tryhackme'
  | 'hackmyvm'
  | 'external';

interface SocialIconProps {
  name: SocialIconName;
  className?: string;
}

const DEFAULT_CLASS = 'w-4 h-4 shrink-0';

function matchesHost(hostname: string, domain: string): boolean {
  const normalized = hostname.toLowerCase();
  return normalized === domain || normalized.endsWith(`.${domain}`);
}

export function inferSocialIconFromUrl(url: string): SocialIconName {
  const trimmed = url.trim();
  if (/^mailto:/i.test(trimmed)) {
    return 'email';
  }

  try {
    const { hostname } = new URL(trimmed);
    if (matchesHost(hostname, 'github.com')) return 'github';
    if (matchesHost(hostname, 'linkedin.com')) return 'linkedin';
    if (matchesHost(hostname, 'tryhackme.com')) return 'tryhackme';
    if (matchesHost(hostname, 'hackmyvm.eu')) return 'hackmyvm';
  } catch {
    return 'external';
  }

  return 'external';
}

export const SocialIcon: React.FC<SocialIconProps> = ({ name, className = DEFAULT_CLASS }) => {
  switch (name) {
    case 'github':
      return (
        <svg
          viewBox="0 0 24 24"
          fill="currentColor"
          aria-hidden="true"
          focusable="false"
          data-social-icon="github"
          className={className}
        >
          <path d="M12 1.5C6.2 1.5 1.5 6.2 1.5 12c0 4.64 3.01 8.58 7.18 9.97.53.1.72-.23.72-.5 0-.25-.01-1.08-.01-1.95-2.92.63-3.54-1.24-3.54-1.24-.48-1.21-1.17-1.54-1.17-1.54-.95-.65.07-.64.07-.64 1.06.07 1.61 1.08 1.61 1.08.94 1.61 2.46 1.14 3.06.87.09-.68.37-1.14.67-1.41-2.33-.26-4.78-1.17-4.78-5.19 0-1.15.41-2.08 1.08-2.82-.11-.26-.47-1.33.1-2.78 0 0 .88-.28 2.89 1.08a10.05 10.05 0 0 1 5.26 0c2-1.36 2.89-1.08 2.89-1.08.57 1.45.21 2.52.1 2.78.67.74 1.08 1.67 1.08 2.82 0 4.03-2.46 4.92-4.8 5.18.38.33.71.97.71 1.95 0 1.41-.01 2.55-.01 2.9 0 .28.19.61.72.5A10.502 10.502 0 0 0 22.5 12c0-5.8-4.7-10.5-10.5-10.5Z" />
        </svg>
      );

    case 'linkedin':
      return (
        <svg
          viewBox="0 0 24 24"
          fill="currentColor"
          aria-hidden="true"
          focusable="false"
          data-social-icon="linkedin"
          className={className}
        >
          <path d="M20.45 2H3.55A1.55 1.55 0 0 0 2 3.55v16.9A1.55 1.55 0 0 0 3.55 22h16.9A1.55 1.55 0 0 0 22 20.45V3.55A1.55 1.55 0 0 0 20.45 2ZM8.09 18.85H5.16V9.43h2.93v9.42ZM6.62 8.14a1.7 1.7 0 1 1 0-3.4 1.7 1.7 0 0 1 0 3.4Zm12.23 10.71h-2.93v-4.58c0-1.09-.02-2.5-1.52-2.5-1.52 0-1.76 1.19-1.76 2.42v4.66H9.71V9.43h2.81v1.29h.04c.39-.74 1.35-1.52 2.77-1.52 2.97 0 3.52 1.95 3.52 4.49v5.16Z" />
        </svg>
      );

    case 'tryhackme':
      return (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.75}
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
          focusable="false"
          data-social-icon="tryhackme"
          className={className}
        >
          <path d="M17.5 19H7a4.5 4.5 0 0 1-.87-8.92A5.5 5.5 0 0 1 16.84 8.5 4 4 0 0 1 17.5 19Z" />
          <circle cx="12" cy="13.5" r="1.25" fill="currentColor" stroke="none" />
        </svg>
      );

    case 'hackmyvm':
      return (
        <Terminal
          strokeWidth={1.75}
          aria-hidden="true"
          focusable="false"
          data-social-icon="hackmyvm"
          className={className}
        />
      );

    case 'email':
      return (
        <Mail
          strokeWidth={1.75}
          aria-hidden="true"
          focusable="false"
          data-social-icon="email"
          className={className}
        />
      );

    case 'external':
    default:
      return (
        <ExternalLink
          strokeWidth={1.75}
          aria-hidden="true"
          focusable="false"
          data-social-icon="external"
          className={className}
        />
      );
  }
};
