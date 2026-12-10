'use client';

import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';

const FAQ_ITEMS = [
  {
    question: 'Why are there no placeholder products listed in the categories right now?',
    answer:
      'Trends حسن is structured to display only genuine, manually curated affiliate products and direct store listings. Rather than populating departments with fabricated prices or demo items, each category awaits real merchant links added by store administrators.',
  },
  {
    question: 'How do affiliate product purchases work when listings are added?',
    answer:
      'Each future affiliate listing includes an external merchant button that redirects you directly to the verified partner retailer to complete checkout under their official pricing, shipping, and return policies.',
  },
  {
    question: 'Are EasyPaisa or SadaPay accounts always visible on the website?',
    answer:
      'No. Payment account visibility is controlled strictly from our server-side admin dashboard. When an administrator hides or disables a payment channel, it is completely excluded from public pages and API responses.',
  },
  {
    question: 'Can new main categories and nested subcategories be added without rebuilding the site?',
    answer:
      'Yes. Administrators can create, rename, reorder, hide, or delete main categories and unlimited nested subcategories directly from the Admin Dashboard, backed by MongoDB or server storage.',
  },
  {
    question: 'How do I track an order?',
    answer:
      'Direct storefront orders can be checked on the Order Tracking page using your Order Reference ID and email address. Orders completed on external affiliate platforms are tracked directly through the respective merchant.',
  },
  {
    question: 'How does customer account registration work?',
    answer:
      'You can create a customer account on the Register page to save your profile, manage addresses, and access wishlist and cart architecture as affiliate and direct listings are published.',
  },
];

export function FaqAccordionClient() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <div className="space-y-3">
      {FAQ_ITEMS.map((item, idx) => {
        const isOpen = openIndex === idx;
        return (
          <div
            key={item.question}
            className="overflow-hidden rounded-xl border border-slate-200 bg-white"
          >
            <button
              type="button"
              onClick={() => setOpenIndex(isOpen ? null : idx)}
              aria-expanded={isOpen}
              className="flex w-full items-center justify-between gap-4 px-6 py-5 text-left cursor-pointer hover:bg-[#F7F8FA]/60 transition-colors"
            >
              <span className="font-sans text-sm sm:text-base font-semibold text-[#14213D]">
                {item.question}
              </span>
              <ChevronDown
                className={`h-4 w-4 shrink-0 text-slate-500 transition-transform duration-200 ${
                  isOpen ? 'rotate-180 text-[#FCA311]' : ''
                }`}
              />
            </button>
            <AnimatePresence initial={false}>
              {isOpen && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.16 }}
                  className="border-t border-slate-100 px-6 py-4 text-sm leading-relaxed text-slate-600"
                >
                  {item.answer}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        );
      })}
    </div>
  );
}
