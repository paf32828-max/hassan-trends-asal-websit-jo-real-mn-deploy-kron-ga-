'use client';

import { useState } from 'react';
import { CheckCircle2, Mail, MapPin, Clock, Send } from 'lucide-react';
import type { SiteSettingsRecord } from '@/lib/db/models';
import {
  buildWhatsAppHref,
  DEFAULT_WHATSAPP_NUMBER,
  WhatsAppLogoIcon,
} from './WhatsAppButton';

export function ContactFormClient({ settings }: { settings: SiteSettingsRecord }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [status, setStatus] = useState<{ type: 'idle' | 'loading' | 'success' | 'error'; text: string }>({
    type: 'idle',
    text: '',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus({ type: 'loading', text: '' });
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, subject, message }),
      });
      const data = (await res.json()) as { message?: string; error?: string; referenceId?: string };
      if (!res.ok) {
        setStatus({ type: 'error', text: data.error || 'Could not submit inquiry.' });
        return;
      }
      setStatus({
        type: 'success',
        text: `${data.message} Reference: ${data.referenceId || 'Received'}`,
      });
      setName('');
      setEmail('');
      setSubject('');
      setMessage('');
    } catch {
      setStatus({ type: 'error', text: 'Network error. Please try again.' });
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-12 space-y-10">
      <div className="border-b border-slate-200 pb-8">
        <p className="text-xs font-semibold uppercase tracking-wider text-[#FCA311]">
          Customer Support
        </p>
        <h1 className="mt-2 font-display text-3xl sm:text-4xl font-semibold text-[#14213D]">
          Contact Us
        </h1>
        <p className="mt-3 text-base text-slate-600 max-w-2xl">
          Questions about categories, affiliate partner inquiries, or order assistance? Send a message directly to the {settings.siteName} team.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Contact Details */}
        <div className="lg:col-span-5 space-y-4">
          <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-5">
            <h2 className="font-display text-xl font-semibold text-[#14213D]">
              Support Channels
            </h2>
            <div className="space-y-4 text-sm">
              <div className="flex items-start gap-3">
                <Mail className="mt-0.5 h-4 w-4 text-[#FCA311] shrink-0" />
                <div>
                  <p className="font-semibold text-[#14213D]">Email</p>
                  <p className="text-slate-600">{settings.contactEmail}</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <MapPin className="mt-0.5 h-4 w-4 text-[#FCA311] shrink-0" />
                <div>
                  <p className="font-semibold text-[#14213D]">Operations</p>
                  <p className="text-slate-600">{settings.contactAddress}</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Clock className="mt-0.5 h-4 w-4 text-[#FCA311] shrink-0" />
                <div>
                  <p className="font-semibold text-[#14213D]">Support Hours</p>
                  <p className="text-slate-600">{settings.supportHours}</p>
                </div>
              </div>
              <div className="border-t border-slate-100 pt-4">
                <a
                  href={buildWhatsAppHref(settings.whatsappNumber)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-3 rounded-lg border border-emerald-600/20 bg-emerald-50/60 p-3 hover:border-[#25D366] hover:bg-emerald-50 transition-colors"
                >
                  <WhatsAppLogoIcon size="md" />
                  <div>
                    <p className="text-xs font-semibold text-emerald-800">
                      WhatsApp Customer Support
                    </p>
                    <p className="font-mono-tabular text-sm font-semibold text-[#14213D]">
                      {settings.whatsappNumber || DEFAULT_WHATSAPP_NUMBER}
                    </p>
                  </div>
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* Contact Form */}
        <div className="lg:col-span-7">
          <form
            onSubmit={handleSubmit}
            className="rounded-xl border border-slate-200 bg-white p-6 sm:p-8 space-y-5"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="contact-name" className="block text-xs font-semibold text-[#14213D]">
                  Full Name
                </label>
                <input
                  id="contact-name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your name"
                  className="mt-1.5 h-10 w-full rounded-md border border-slate-300 bg-[#F7F8FA] px-3 text-sm focus:border-[#14213D] focus:bg-white focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="contact-email" className="block text-xs font-semibold text-[#14213D]">
                  Email Address
                </label>
                <input
                  id="contact-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="mt-1.5 h-10 w-full rounded-md border border-slate-300 bg-[#F7F8FA] px-3 text-sm focus:border-[#14213D] focus:bg-white focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label htmlFor="contact-subject" className="block text-xs font-semibold text-[#14213D]">
                Subject
              </label>
              <input
                id="contact-subject"
                type="text"
                required
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="How can we assist you?"
                className="mt-1.5 h-10 w-full rounded-md border border-slate-300 bg-[#F7F8FA] px-3 text-sm focus:border-[#14213D] focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="contact-message" className="block text-xs font-semibold text-[#14213D]">
                Message
              </label>
              <textarea
                id="contact-message"
                rows={5}
                required
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Share details of your inquiry..."
                className="mt-1.5 w-full rounded-md border border-slate-300 bg-[#F7F8FA] p-3 text-sm focus:border-[#14213D] focus:bg-white focus:outline-none"
              />
            </div>

            {status.text && (
              <div
                className={`flex items-start gap-2 rounded-md border p-3 text-xs font-medium ${
                  status.type === 'error'
                    ? 'border-rose-200 bg-rose-50 text-rose-700'
                    : 'border-amber-200 bg-amber-50 text-[#14213D]'
                }`}
              >
                {status.type === 'success' && <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#FCA311]" />}
                <span>{status.text}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={status.type === 'loading'}
              className="inline-flex items-center gap-2 rounded-md bg-[#14213D] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#1e325c] transition-colors cursor-pointer disabled:opacity-60"
            >
              <Send className="h-4 w-4 text-[#FCA311]" />
              <span>{status.type === 'loading' ? 'Sending...' : 'Send Message'}</span>
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
