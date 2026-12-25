import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useI18n } from '../app/i18n';

export const NotFoundScreen: React.FC = () => {
  const location = useLocation();
  const { ui } = useI18n();

  return (
    <main className="flex-1">
      <div className="max-w-[1120px] mx-auto px-4 md:px-6 pt-10 pb-16">
        <div className="rounded-[8px] border border-[#232A36]/55 matte-aluminum px-6 py-14 text-center">
          <p className="text-[40px] sm:text-[48px] font-bold tracking-[-1px] text-[#60A7BF] tabular-nums">
            404
          </p>
          <p className="mt-3 font-mono text-[14px] font-semibold tracking-wider text-[#EAECEF]">
            {ui.status.notFoundTitle}
          </p>
          <p className="mt-2 break-all font-mono text-[12px] crisp-meta">
            <span className="text-[#60A7BF]">&gt;</span> {location.pathname}{' '}
            {ui.status.notFoundBody}
          </p>
          <Link
            to="/"
            className="mt-6 inline-flex items-center gap-2 rounded-[6px] border border-[#232A36] bg-[#1A202B] px-4 py-2 font-mono text-[12px] font-medium text-[#EAECEF] transition-colors duration-[120ms] ease-out hover:border-[#60A7BF]/50 hover:text-[#60A7BF]"
          >
            <span>←</span>
            <span>{ui.status.backHome}</span>
          </Link>
        </div>
      </div>
    </main>
  );
};
