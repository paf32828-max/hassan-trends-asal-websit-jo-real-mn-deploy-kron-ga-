'use client';

import { motion } from 'motion/react';
import { MessageCircle, Phone } from 'lucide-react';

export const DEFAULT_WHATSAPP_NUMBER = '+923209871210';

export function buildWhatsAppHref(rawNumber?: string, message?: string): string {
  const digits = (rawNumber || DEFAULT_WHATSAPP_NUMBER).replace(/\D/g, '') || '923209871210';
  const text = encodeURIComponent(
    message || 'Hello Trends حسن Customer Support, I need assistance.'
  );
  return `https://wa.me/${digits}?text=${text}`;
}

export function WhatsAppLogoIcon({ size = 'md' }: { size?: 'sm' | 'md' | 'lg' }) {
  const boxClass =
    size === 'sm'
      ? 'h-7 w-7'
      : size === 'lg'
      ? 'h-11 w-11'
      : 'h-9 w-9';
  const bubbleClass =
    size === 'sm'
      ? 'h-4 w-4'
      : size === 'lg'
      ? 'h-6 w-6'
      : 'h-5 w-5';
  const phoneClass =
    size === 'sm'
      ? 'h-2 w-2'
      : size === 'lg'
      ? 'h-2.5 w-2.5'
      : 'h-2.5 w-2.5';

  return (
    <span
      className={`relative inline-flex shrink-0 items-center justify-center rounded-full bg-[#25D366] text-white shadow-sm ${boxClass}`}
      aria-hidden="true"
    >
      <MessageCircle className={`${bubbleClass} fill-white/15 stroke-[2.2]`} />
      <Phone className={`absolute ${phoneClass} fill-white stroke-[2.2]`} />
    </span>
  );
}

export function WhatsAppButton({ whatsappNumber }: { whatsappNumber?: string }) {
  const displayNumber = whatsappNumber?.trim() || DEFAULT_WHATSAPP_NUMBER;
  const href = buildWhatsAppHref(displayNumber);

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: 'easeOut' }}
      className="fixed bottom-5 right-5 z-40"
    >
      <motion.a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        whileHover={{ scale: 1.03, y: -2 }}
        whileTap={{ scale: 0.98 }}
        aria-label={`Chat on WhatsApp Customer Support (${displayNumber})`}
        title={`WhatsApp Customer Support: ${displayNumber}`}
        className="group flex items-center gap-3 rounded-xl border border-emerald-600/25 bg-white p-2 sm:pr-4 shadow-lg shadow-[#14213D]/15 hover:border-[#25D366] hover:shadow-xl transition-colors"
      >
        <span className="relative flex items-center justify-center">
          <span className="absolute inline-flex h-10 w-10 animate-ping rounded-full bg-[#25D366]/35" />
          <WhatsAppLogoIcon size="lg" />
        </span>
        <div className="hidden sm:block text-left leading-tight">
          <span className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-emerald-700">
            <span className="h-1.5 w-1.5 rounded-full bg-[#25D366]" />
            WhatsApp Support
          </span>
          <span className="mt-0.5 block font-mono-tabular text-xs font-semibold text-[#14213D] group-hover:text-emerald-800">
            {displayNumber}
          </span>
        </div>
      </motion.a>
    </motion.div>
  );
}
