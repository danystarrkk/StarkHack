import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useI18n } from '../app/i18n';
import { SocialIcon } from './SocialIcons';

export const Footer: React.FC = () => {
  const { ui } = useI18n();
  const navigate = useNavigate();

  return (
    <footer className="border-t border-[#232A36] bg-[#0C0F14]">
      <div className="max-w-[1120px] mx-auto px-4 md:px-6 py-8 flex flex-col sm:flex-row items-center justify-between gap-4">
        <span className="font-mono text-[12px] crisp-meta">{ui.footer.copyright}</span>
        <div className="flex items-center gap-6">
          <a
            href="https://github.com/danystarrkk"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 text-[12px] font-medium crisp-meta crisp-hover transition-colors duration-[120ms] ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#60A7BF] rounded-[4px]"
          >
            <SocialIcon name="github" />
            <span>{ui.footer.github}</span>
          </a>
          <a
            href="https://www.linkedin.com/in/daniel-estrella-62ab62217"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 text-[12px] font-medium crisp-meta crisp-hover transition-colors duration-[120ms] ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#60A7BF] rounded-[4px]"
          >
            <SocialIcon name="linkedin" />
            <span>{ui.footer.linkedin}</span>
          </a>
          <button
            type="button"
            onClick={() => navigate('/about')}
            className="inline-flex items-center gap-2 text-[12px] font-medium crisp-meta crisp-hover transition-colors duration-[120ms] ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#60A7BF] rounded-[4px] cursor-pointer"
          >
            <SocialIcon name="email" />
            <span>{ui.footer.contact}</span>
          </button>
        </div>
      </div>
    </footer>
  );
};
