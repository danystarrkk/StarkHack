import React, { useEffect, useRef, useState } from 'react';
import { Check } from 'lucide-react';
import { SocialIcon } from '../components/SocialIcons';
import { useI18n } from '../app/i18n';
import { useUiChrome } from '../app/uiChrome';
import {
  ScrollReveal,
  SpotlightCard,
  usePrefersReducedMotion,
} from '../components/MotionPrimitives';

const STACK_GROUPS = [
  {
    title: { es: 'Ofensiva & CTFs', en: 'Offensive & CTFs' },
    items: ['HackMyVM', 'TryHackMe', 'DockerLabs', 'Nmap', 'Burp Suite'],
  },
  {
    title: { es: 'Sistemas & Redes', en: 'Systems & Networks' },
    items: ['Fedora Linux', 'Arch (WSL2)', 'Cisco IOS', 'OSPF', 'VLANs'],
  },
  {
    title: { es: 'Automatización & Web', en: 'Automation & Web' },
    items: ['Bash', 'Python', 'Docker', 'Nginx', 'SQL'],
  },
  {
    title: { es: 'Laboratorio & IA', en: 'Lab & AI' },
    items: ['QEMU/KVM', 'VMware', 'EVE-NG', 'llama.cpp'],
  },
] as const;

const MILESTONES = [
  {
    date: { es: '2026-12', en: '2026-12' },
    title: { es: 'Desarrollo de FARADAY', en: 'FARADAY development' },
    description: {
      es: 'Asistente CLI de razonamiento para pentesting y automatización de comandos.',
      en: 'CLI reasoning assistant for pentesting workflows and command automation.',
    },
  },
  {
    date: { es: '2026-11', en: '2026-11' },
    title: { es: 'IESS Hackathon — IESS-Sentinel', en: 'IESS Hackathon — IESS-Sentinel' },
    description: {
      es: 'Co-diseño de plataforma de triaje y reporte ciudadano para SOC/CSIRT.',
      en: 'Co-design of a citizen reporting and triage platform for SOC/CSIRT teams.',
    },
  },
  {
    date: { es: '2026-10', en: '2026-10' },
    title: { es: 'CTF Avíspate & Centinela Digital I', en: 'CTF Avíspate & Centinela Digital I' },
    description: {
      es: 'Participación en competencias presenciales y regionales de ciberseguridad.',
      en: 'Participation in in-person and regional cybersecurity competitions.',
    },
  },
  {
    date: { es: 'Actualidad', en: 'Present' },
    title: { es: 'Ingeniería en TI · ESPE', en: 'IT Engineering · ESPE' },
    description: {
      es: 'Formación universitaria en redes, bases de datos y seguridad informática en Quito.',
      en: 'Undergraduate studies in networking, databases and information security in Quito.',
    },
  },
] as const;

export const AboutScreen: React.FC = () => {
  const { lang, ui } = useI18n();
  const { showToast } = useUiChrome();
  const reducedMotion = usePrefersReducedMotion();
  const [emailCopied, setEmailCopied] = useState(false);
  const emailTimerRef = useRef<number | null>(null);

  const timelineListRef = useRef<HTMLOListElement>(null);
  const timelineTrackRef = useRef<HTMLSpanElement>(null);
  const milestoneItemRefs = useRef<Array<HTMLLIElement | null>>([]);
  const [activeMilestones, setActiveMilestones] = useState<number>(
    reducedMotion ? MILESTONES.length : 0
  );

  useEffect(() => {
    return () => {
      if (emailTimerRef.current !== null) {
        window.clearTimeout(emailTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (reducedMotion) {
      if (timelineTrackRef.current) {
        timelineTrackRef.current.style.transform = 'scaleY(1)';
      }
      setActiveMilestones(MILESTONES.length);
      return;
    }

    let rafId = 0;

    const updateTimeline = () => {
      rafId = 0;
      const list = timelineListRef.current;
      const track = timelineTrackRef.current;
      if (!list || !track) return;

      const rect = list.getBoundingClientRect();
      const trackHeight = Math.max(1, rect.height - 12);
      const anchorY = window.innerHeight * 0.72;
      let progress = (anchorY - (rect.top + 6)) / trackHeight;

      const scrollBottomGap =
        document.documentElement.scrollHeight - (window.scrollY + window.innerHeight);
      if (scrollBottomGap < 120) {
        const bottomBlend = 1 - Math.max(0, scrollBottomGap) / 120;
        progress = Math.max(progress, bottomBlend);
      }

      const clamped = Math.max(0, Math.min(1, progress));
      track.style.transform = `scaleY(${clamped.toFixed(4)})`;

      const filledPx = clamped * trackHeight;
      let reached = 0;
      for (let i = 0; i < MILESTONES.length; i++) {
        const item = milestoneItemRefs.current[i];
        const dotOffset = item
          ? item.offsetTop
          : (i / Math.max(1, MILESTONES.length - 1)) * trackHeight;
        if (filledPx >= Math.max(0, dotOffset - 2)) {
          reached = i + 1;
        }
      }
      setActiveMilestones((prev) => (prev === reached ? prev : reached));
    };

    const handleScrollOrResize = () => {
      if (rafId === 0) {
        rafId = window.requestAnimationFrame(updateTimeline);
      }
    };

    updateTimeline();
    window.addEventListener('scroll', handleScrollOrResize, { passive: true });
    window.addEventListener('resize', handleScrollOrResize, { passive: true });
    return () => {
      window.removeEventListener('scroll', handleScrollOrResize);
      window.removeEventListener('resize', handleScrollOrResize);
      if (rafId !== 0) window.cancelAnimationFrame(rafId);
    };
  }, [reducedMotion]);

  const handleCopyEmail = () => {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText('danielestrella17@gmail.com').catch(() => {});
    }
    if (emailTimerRef.current !== null) {
      window.clearTimeout(emailTimerRef.current);
    }
    setEmailCopied(true);
    showToast(lang === 'es' ? 'Correo copiado' : 'Email copied');
    emailTimerRef.current = window.setTimeout(() => {
      setEmailCopied(false);
      emailTimerRef.current = null;
    }, 1800);
  };

  return (
    <main id="sobre-mi-top" className="flex-1">
      <div className="max-w-[1120px] mx-auto px-4 md:px-6 pt-6 md:pt-8 pb-16 flex flex-col gap-8">
        {/* Open Hero Intro */}
        <header className="relative flex flex-col gap-4 pb-8 border-b border-[#232A36] overflow-hidden">
          <div className="absolute inset-0 hero-dot-grid opacity-30 pointer-events-none" aria-hidden="true" />
          <div className="relative flex flex-col gap-2">
            <span className="font-mono text-[12px] text-[#60A7BF]">{ui.about.kicker}</span>
            <h1 className="font-bold text-[32px] leading-[36px] tracking-[-0.5px] md:text-[44px] md:leading-[48px] md:tracking-[-1px] crisp-title">
              {ui.about.title}
            </h1>
            <p className="text-[15px] md:text-[16px] leading-[26px] crisp-body text-pretty max-w-[68ch]">
              {ui.about.intro}
            </p>
          </div>
        </header>

        {/* 2-Column Split */}
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_320px] gap-8 lg:gap-12 items-start">
          {/* Left Column */}
          <div className="min-w-0 flex flex-col gap-12">
            <ScrollReveal triggerOnce>
              <section className="flex flex-col gap-4">
                <h2 className="font-semibold text-[22px] md:text-[24px] leading-[30px] tracking-[-0.25px] crisp-title">
                  {ui.about.focusHeading}
                </h2>
                <div className="flex flex-col gap-4">
                  <p className="text-[16px] leading-[26px] crisp-body prose-reading text-pretty max-w-[72ch]">
                    {ui.about.focusP1}
                  </p>
                  <p className="text-[16px] leading-[26px] crisp-body prose-reading text-pretty max-w-[72ch]">
                    {ui.about.focusP2}
                  </p>
                </div>
              </section>
            </ScrollReveal>

            <section className="flex flex-col gap-4">
              <ScrollReveal triggerOnce>
                <h2 className="font-semibold text-[22px] md:text-[24px] leading-[30px] tracking-[-0.25px] crisp-title">
                  {ui.about.stackHeading}
                </h2>
              </ScrollReveal>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-stretch">
                {STACK_GROUPS.map((group, idx) => (
                  <ScrollReveal
                    key={group.title.es}
                    delayMs={idx * 60}
                    triggerOnce
                    className="h-full"
                  >
                    <SpotlightCard
                      as="div"
                      className="border border-[#232A36]/55 matte-aluminum rounded-[8px] p-6 flex flex-col gap-4 h-full hover:border-[#60A7BF]/35"
                    >
                      <h3 className="font-semibold text-[16px] crisp-title">{group.title[lang]}</h3>
                      <div className="flex flex-wrap items-center gap-1.5">
                        {group.items.map((item) => (
                          <span
                            key={item}
                            className="font-mono text-[12px] px-2 py-0.5 rounded-[6px] bg-[#1A202B]/70 border border-[#232A36] text-[#94A0B2]"
                          >
                            {item}
                          </span>
                        ))}
                      </div>
                    </SpotlightCard>
                  </ScrollReveal>
                ))}
              </div>
            </section>

            {/* Hitos recientes — Scroll-linked 1px cyan track */}
            <section className="flex flex-col gap-4">
              <ScrollReveal triggerOnce>
                <h2 className="font-semibold text-[22px] md:text-[24px] leading-[30px] tracking-[-0.25px] crisp-title">
                  {ui.about.milestonesHeading}
                </h2>
              </ScrollReveal>

              <ol ref={timelineListRef} className="relative ml-2 pl-6 flex flex-col gap-6">
                <span
                  aria-hidden="true"
                  className="absolute left-0 top-1.5 bottom-1.5 w-[1px] bg-[#232A36]"
                />
                <span
                  ref={timelineTrackRef}
                  aria-hidden="true"
                  className="absolute left-0 top-1.5 bottom-1.5 w-[1px] bg-[#60A7BF] origin-top will-change-transform"
                  style={{ transform: reducedMotion ? 'scaleY(1)' : 'scaleY(0)' }}
                />

                {MILESTONES.map((ms, idx) => {
                  const isReached = idx < activeMilestones;
                  return (
                    <li
                      key={ms.title.es}
                      ref={(el) => {
                        milestoneItemRefs.current[idx] = el;
                      }}
                      className="relative flex flex-col gap-1"
                    >
                      <span
                        aria-hidden="true"
                        className={`absolute -left-[27.5px] top-1.5 w-2 h-2 rounded-full ring-4 ring-[#0C0F14] transition-colors duration-[120ms] ease-out ${
                          isReached
                            ? 'bg-[#60A7BF]'
                            : 'bg-[#13171F] border border-[#60A7BF]/45'
                        }`}
                      />
                      <span
                        className={`font-mono text-[12px] tabular-nums transition-colors duration-[120ms] ease-out ${
                          isReached ? 'text-[#60A7BF]' : 'crisp-meta'
                        }`}
                      >
                        {ms.date[lang]}
                      </span>
                      <h3 className="font-semibold text-[16px] crisp-title">{ms.title[lang]}</h3>
                      <p className="text-[14px] leading-[22px] crisp-body text-pretty">
                        {ms.description[lang]}
                      </p>
                    </li>
                  );
                })}
              </ol>
            </section>
          </div>

          {/* Right Sticky Sidebar */}
          <aside className="lg:sticky lg:top-[88px] w-full lg:w-[320px] flex flex-col gap-6">
            <div className="border border-[#232A36]/55 matte-aluminum rounded-[8px] p-6 flex flex-col gap-4">
              <div className="flex flex-col items-center text-center gap-3 pb-4 border-b border-[#232A36]/60">
                <div className="w-20 h-20 rounded-full overflow-hidden border border-[#232A36] bg-[#090C10]">
                  <img
                    src="/ui/avatar.webp"
                    alt="Stark"
                    loading="lazy"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="flex flex-col gap-0.5">
                  <span className="font-semibold text-[16px] crisp-title">{ui.about.handle}</span>
                  <span className="font-mono text-[12px] crisp-meta">{ui.about.location}</span>
                </div>
              </div>

              <dl className="divide-y divide-[#232A36]/60 font-mono text-[12px]">
                <div className="py-2 first:pt-0 flex items-center justify-between gap-2">
                  <dt className="crisp-meta">{ui.about.degreeLabel}</dt>
                  <dd className="crisp-title">{ui.about.degreeValue}</dd>
                </div>
                <div className="py-2 flex items-center justify-between gap-2">
                  <dt className="crisp-meta">{ui.about.focusLabel}</dt>
                  <dd className="text-[#60A7BF]">{ui.about.focusValue}</dd>
                </div>
                <div className="py-2 last:pb-0 flex items-center justify-between gap-2">
                  <dt className="crisp-meta">{ui.about.langLabel}</dt>
                  <dd className="crisp-title">{ui.about.langValue}</dd>
                </div>
              </dl>
            </div>

            <div className="border border-[#232A36]/55 matte-aluminum rounded-[8px] p-6 flex flex-col gap-4">
              <h2 className="font-semibold text-[16px] crisp-title pb-2 border-b border-[#232A36]/60">
                {ui.about.contactHeading}
              </h2>

              <div className="flex flex-col gap-1.5">
                <a
                  href="https://github.com/danystarrkk"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex items-center justify-between px-3 py-2 rounded-[6px] bg-[#1A202B]/55 border border-[#232A36] font-mono text-[12px] crisp-meta crisp-hover hover:bg-[#1A202B] hover:border-[#60A7BF]/45 transition-colors duration-[120ms] ease-out"
                >
                  <span className="inline-flex items-center gap-2">
                    <SocialIcon name="github" />
                    <span>GitHub</span>
                  </span>
                  <span
                    aria-hidden="true"
                    className="inline-block text-[#60A7BF] transition-transform duration-[120ms] ease-out group-hover:translate-x-[2px] group-hover:-translate-y-[2px]"
                  >
                    ↗
                  </span>
                </a>
                <a
                  href="https://www.linkedin.com/in/daniel-estrella-62ab62217"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex items-center justify-between px-3 py-2 rounded-[6px] bg-[#1A202B]/55 border border-[#232A36] font-mono text-[12px] crisp-meta crisp-hover hover:bg-[#1A202B] hover:border-[#60A7BF]/45 transition-colors duration-[120ms] ease-out"
                >
                  <span className="inline-flex items-center gap-2">
                    <SocialIcon name="linkedin" />
                    <span>LinkedIn</span>
                  </span>
                  <span
                    aria-hidden="true"
                    className="inline-block text-[#60A7BF] transition-transform duration-[120ms] ease-out group-hover:translate-x-[2px] group-hover:-translate-y-[2px]"
                  >
                    ↗
                  </span>
                </a>
                <button
                  type="button"
                  onClick={handleCopyEmail}
                  className="group flex items-center justify-between px-3 py-2 rounded-[6px] bg-[#003543]/70 border border-[#60A7BF]/45 font-mono text-[12px] text-[#B5EBFF] hover:bg-[#003543] transition-colors duration-[120ms] ease-out cursor-pointer"
                >
                  <span className="inline-flex items-center gap-2">
                    <SocialIcon name="email" />
                    <span>{emailCopied ? ui.about.copiedEmail : ui.about.sendEmail}</span>
                  </span>
                  {emailCopied ? (
                    <Check className="w-3.5 h-3.5 text-[#7BB07E]" aria-hidden="true" />
                  ) : (
                    <span
                      aria-hidden="true"
                      className="inline-block transition-transform duration-[120ms] ease-out group-hover:translate-x-[4px]"
                    >
                      →
                    </span>
                  )}
                </button>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
};
