import React from 'react';
import { Check } from 'lucide-react';

interface MicroToastProps {
  message: string | null;
  visible: boolean;
}

export const MicroToast: React.FC<MicroToastProps> = ({ message, visible }) => {
  if (!message) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      aria-atomic="true"
      className={`fixed bottom-5 right-5 z-[60] pointer-events-none transition-[opacity,transform] duration-200 ease-out ${
        visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-2'
      }`}
    >
      <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-[8px] matte-aluminum border border-[#232A36] shadow-[0_10px_24px_-6px_rgba(0,0,0,0.45)] backdrop-blur-sm">
        <Check className="w-3.5 h-3.5 text-[#7BB07E] shrink-0" aria-hidden="true" />
        <span className="font-mono text-[12px] leading-none text-[#EAECEF] tracking-[0.01em]">
          {message}
        </span>
      </div>
    </div>
  );
};
