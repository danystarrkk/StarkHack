import React from 'react';
import { useNavigate } from 'react-router-dom';
import { TerminalHero } from '../components/TerminalHero';
import { NewsWriteups } from '../components/NewsWriteups';
import { FeaturedProjects } from '../components/FeaturedProjects';
import { loadHomeContent } from '../lib/homeModel';
import type { Writeup } from '../types';
import { projectDetailPath, writeupDetailPath } from '../lib/paths';
import { useTerminal } from '../app/terminal';
import { useUiChrome } from '../app/uiChrome';
import { useI18n } from '../app/i18n';
import { useContentQuery } from '../lib/useContentQuery';

export const Home: React.FC = () => {
  const navigate = useNavigate();
  const { openTerminal } = useTerminal();
  const { showToast } = useUiChrome();
  const { ui } = useI18n();

  const { data: homeContent, status: homeStatus, error: homeError } = useContentQuery(() =>
    loadHomeContent()
  );
  const homeWriteups = homeContent?.writeups ?? [];
  const homeProjects = homeContent?.projects ?? [];
  const homeWriteupTotal = homeContent?.writeupTotal ?? 0;
  const homeProjectTotal = homeContent?.projectTotal ?? 0;
  const homeCertificateTotal = homeContent?.certificateTotal ?? 0;

  const openWriteup = (writeup: Writeup): void => {
    if (writeup.platformId) {
      navigate(writeupDetailPath(writeup.platformId, writeup.id));
    } else {
      navigate('/writeups');
    }
  };

  return (
    <main id="inicio" className="flex-1">
      <TerminalHero
        onOpenTerminal={openTerminal}
        writeupCount={homeWriteupTotal}
        projectCount={homeProjectTotal}
        certificateCount={homeCertificateTotal}
      />

      {homeStatus === 'loading' && (
        <div className="max-w-[1120px] mx-auto px-4 md:px-6 pb-16">
          <div className="rounded-[8px] border border-[#232A36]/55 matte-aluminum px-6 py-10 text-center">
            <p className="font-mono text-[12px] crisp-meta">
              <span className="text-[#60A7BF]">&gt;</span> {ui.status.loadingIndex}
            </p>
          </div>
        </div>
      )}

      {homeStatus === 'error' && (
        <div className="max-w-[1120px] mx-auto px-4 md:px-6 pb-16">
          <div className="rounded-[8px] border border-[#C87F84]/35 bg-[#C87F84]/10 px-6 py-10 text-center">
            <p className="font-mono text-[12px] text-[#C87F84]">
              <span className="text-[#60A7BF]">&gt;</span> {ui.status.errorIndex}
            </p>
            <p className="mt-2 break-words text-[11px] font-mono crisp-meta">{homeError}</p>
          </div>
        </div>
      )}

      {homeStatus === 'ready' && (
        <>
          <NewsWriteups
            writeups={homeWriteups}
            totalCount={homeWriteupTotal}
            onSelectWriteup={openWriteup}
            onExploreAll={() => navigate('/writeups')}
            onToast={showToast}
          />

          <FeaturedProjects
            projects={homeProjects}
            totalCount={homeProjectTotal}
            onSelectProject={(project) => navigate(projectDetailPath(project.id))}
            onExploreAll={() => navigate('/projects')}
          />
        </>
      )}
    </main>
  );
};
