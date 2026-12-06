import React, { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { AEO_FAQ_ITEMS } from '../seo/seoData';

export const AeoFaqSection: React.FC = () => {
  // Keep first two high-intent answers open by default for immediate scanning
  const [openIds, setOpenIds] = useState<ReadonlySet<string>>(
    () => new Set([AEO_FAQ_ITEMS[0].id, AEO_FAQ_ITEMS[1].id]),
  );

  const toggleItem = (id: string) => {
    setOpenIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  return (
    <section
      id="faq"
      aria-labelledby="faq-heading"
      data-testid="aeo-faq-section"
      className="border-b border-slate-200 bg-white py-20 lg:py-24"
    >
      <div className="mx-auto max-w-[1280px] px-6 md:px-8">
        <div className="max-w-[68ch]">
          <p className="text-sm font-semibold text-[#d45d07]">Questions &amp; Technical Reference</p>
          <h2
            id="faq-heading"
            className="mt-2 font-display text-[clamp(1.875rem,3vw,2.5rem)] font-extrabold leading-[1.14] tracking-[-0.028em] text-[#0b1220]"
          >
            Direct answers about how REALMS works.
          </h2>
          <p className="mt-3 text-base leading-[1.65] text-slate-600">
            Concise explanations of our 20 interactive physics and generative engines, 218-compound
            chemistry lab, custom image modes, exports, and browser privacy.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 items-start gap-4 lg:grid-cols-2">
          {AEO_FAQ_ITEMS.map((item) => {
            const isOpen = openIds.has(item.id);
            const panelId = `faq-panel-${item.id}`;
            return (
              <div
                key={item.id}
                className="flex flex-col rounded-xl border border-slate-200 bg-[#f8fafc] transition-colors hover:border-slate-300"
              >
                <h3 className="m-0">
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    data-testid={`faq-toggle-${item.id}`}
                    onClick={() => toggleItem(item.id)}
                    className="flex w-full items-start justify-between gap-4 px-5 py-4 text-left"
                  >
                    <div>
                      <span className="block font-mono text-[11px] font-medium text-[#d45d07]">
                        {item.category}
                      </span>
                      <span className="mt-1 block font-display text-[15px] font-bold leading-[1.35] text-[#0b1220]">
                        {item.question}
                      </span>
                    </div>
                    <ChevronDown
                      aria-hidden="true"
                      className={`mt-1 h-4 w-4 shrink-0 text-slate-500 transition-transform duration-150 ${
                        isOpen ? 'rotate-180 text-[#0b1220]' : ''
                      }`}
                    />
                  </button>
                </h3>
                <div
                  id={panelId}
                  hidden={!isOpen}
                  className="border-t border-slate-200/80 px-5 pb-4 pt-3 text-sm leading-[1.65] text-slate-600"
                >
                  {item.answer}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
