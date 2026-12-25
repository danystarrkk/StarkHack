import React from 'react';
import { useI18n } from '../app/i18n';

export const GlobalErrorFallback: React.FC = () => {
  const { ui } = useI18n();

  return (
    <main className="flex-1">
      <div className="max-w-[1120px] mx-auto px-4 md:px-6 pt-10 pb-16">
        <div className="rounded-[8px] border border-[#C87F84]/35 bg-[#C87F84]/10 px-6 py-10 text-center">
          <p className="font-mono text-[14px] font-semibold tracking-wider text-[#EAECEF]">
            {ui.status.unexpectedErrorTitle}
          </p>
          <p className="mx-auto mt-3 max-w-2xl font-mono text-[12px] leading-relaxed crisp-body">
            <span className="text-[#C87F84]">&gt;</span> {ui.status.unexpectedErrorBody}
          </p>
          <a
            href="/"
            className="mt-6 inline-flex items-center gap-2 rounded-[6px] border border-[#232A36] bg-[#1A202B] px-4 py-2 font-mono text-[12px] font-medium text-[#EAECEF] transition-colors duration-[120ms] ease-out hover:border-[#60A7BF]/50 hover:text-[#60A7BF]"
          >
            <span>←</span>
            <span>{ui.status.backHome}</span>
          </a>
        </div>
      </div>
    </main>
  );
};

export class GlobalErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean }
> {
  state: { hasError: boolean } = { hasError: false };

  static getDerivedStateFromError(): { hasError: boolean } {
    return { hasError: true };
  }

  componentDidCatch(error: unknown): void {
    console.error('App shell failed to render:', error);
  }

  render(): React.ReactNode {
    return this.state.hasError ? <GlobalErrorFallback /> : this.props.children;
  }
}
