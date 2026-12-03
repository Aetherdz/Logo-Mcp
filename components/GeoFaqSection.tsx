'use client';

import { usePreferences } from '@/components/PreferencesProvider';

import { useState } from 'react';
import { ChevronDown, FileText } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { GEO_FAQ_ITEMS } from '@/lib/seo';

export default function GeoFaqSection() {
  const { t } = usePreferences();
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section id="faq" className="scroll-mt-16 border-b border-[var(--line)] bg-[var(--canvas)]">
      <div className="relative max-w-[1280px] mx-auto border-x border-[var(--line-soft)] px-6 sm:px-10 py-14 lg:py-20">
        {/* Architectural corner crosshairs */}
        <span
          aria-hidden="true"
          className="hidden sm:block pointer-events-none select-none absolute -bottom-2.5 -left-[5px] font-mono text-xs text-zinc-300 leading-none"
        >
          +
        </span>
        <span
          aria-hidden="true"
          className="hidden sm:block pointer-events-none select-none absolute -bottom-2.5 -right-[5px] font-mono text-xs text-zinc-300 leading-none"
        >
          +
        </span>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Left 4 cols: Editorial Heading + AI Crawler Reference */}
          <div className="lg:col-span-4">
            <p className="angle-tag text-xs font-mono font-medium text-indigo-600 mb-2">{t('faq.tag')}</p>
            <h2 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-[var(--ink)] text-balance">{t('faq.title')}</h2>
            <p className="mt-3 text-sm text-[var(--muted)] leading-relaxed">{t('faq.lead')}</p>

            <div className="mt-6 pt-5 border-t border-[var(--line)] space-y-2.5 text-xs">
              <p className="font-medium text-[var(--ink)]">Machine-readable indexes (GEO)</p>
              <div className="flex flex-wrap items-center gap-3 font-mono text-[var(--muted)]">
                <a
                  href="/llms.txt"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 hover:text-indigo-700 underline underline-offset-4 transition-colors"
                >
                  <FileText className="w-3.5 h-3.5 text-indigo-600" aria-hidden="true" />
                  <span>/llms.txt</span>
                </a>
                <a
                  href="/llms-full.txt"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 hover:text-indigo-700 underline underline-offset-4 transition-colors"
                >
                  <FileText className="w-3.5 h-3.5 text-indigo-600" aria-hidden="true" />
                  <span>/llms-full.txt</span>
                </a>
                <a
                  href="/sitemap.xml"
                  target="_blank"
                  rel="noreferrer"
                  className="hover:text-indigo-700 underline underline-offset-4 transition-colors"
                >
                  /sitemap.xml
                </a>
              </div>
            </div>
          </div>

          {/* Right 8 cols: Crisp Swiss Accordion with smooth motion reveal */}
          <div className="lg:col-span-8 bg-[var(--surface)] border border-[var(--line)] rounded-lg divide-y divide-[var(--line)] overflow-hidden shadow-[0_2px_8px_rgba(9,9,11,0.03)]">
            {GEO_FAQ_ITEMS.map((item, idx) => {
              const isOpen = openIndex === idx;
              return (
                <div key={item.question} className={isOpen ? 'bg-indigo-50/25' : 'bg-[var(--surface)]'}>
                  <h3>
                    <button
                      type="button"
                      onClick={() => setOpenIndex(isOpen ? null : idx)}
                      aria-expanded={isOpen}
                      className="w-full px-6 py-4.5 text-left flex items-center justify-between gap-4 hover:bg-indigo-50/35 transition-colors focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-indigo-600"
                    >
                      <span
                        className={`text-sm font-semibold leading-snug transition-colors ${
                          isOpen ? 'text-indigo-950' : 'text-[var(--ink)]'
                        }`}
                      >
                        {item.question}
                      </span>
                      <ChevronDown
                        className={`w-4 h-4 shrink-0 transition-transform duration-200 ${
                          isOpen ? 'rotate-180 text-indigo-600' : 'text-[var(--muted2)]'
                        }`}
                        aria-hidden="true"
                      />
                    </button>
                  </h3>
                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        key="answer"
                        initial={{ opacity: 0, y: -4 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -4 }}
                        transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                        className="px-6 pb-5 pt-0.5 text-sm text-[var(--muted)] leading-relaxed"
                      >
                        {item.answer}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
