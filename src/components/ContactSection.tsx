import React, { useEffect, useState } from 'react';
import { ArrowUpRight, Check, CheckCircle2, Copy, FileDown, Mail } from 'lucide-react';
import { motion } from 'motion/react';
import { PROFILE } from '../data/seedProjects';
import { InquiryFormValues, PortfolioSettings } from '../types/portfolio';
import { resolveAssetUrl, validateInquiryInput } from '../utils/portfolio';

interface ContactSectionProps {
  settings: PortfolioSettings;
  prefilledSubject?: string;
  onOpenResume: () => void;
  onSubmitInquiry: (payload: InquiryFormValues) => Promise<void>;
}

const EMPTY_INQUIRY: InquiryFormValues = {
  senderName: '',
  senderEmail: '',
  subject: '',
  message: '',
};

export function ContactSection({
  settings,
  prefilledSubject,
  onOpenResume,
  onSubmitInquiry,
}: ContactSectionProps) {
  const [form, setForm] = useState<InquiryFormValues>(EMPTY_INQUIRY);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [emailCopied, setEmailCopied] = useState(false);

  useEffect(() => {
    if (prefilledSubject && prefilledSubject.trim()) {
      setForm((prev) => ({ ...prev, subject: prefilledSubject.trim() }));
      setSubmitted(false);
    }
  }, [prefilledSubject]);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard?.writeText(PROFILE.email);
    } catch {
      // Fallback if clipboard API restricted
    }
    setEmailCopied(true);
    window.setTimeout(() => setEmailCopied(false), 2200);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);
    setSubmitted(false);

    const check = validateInquiryInput(form);
    if (!check.valid || !check.sanitized) {
      setErrors(check.errors);
      return;
    }

    setErrors({});
    setSubmitting(true);
    try {
      await onSubmitInquiry(check.sanitized);
      setForm(EMPTY_INQUIRY);
      setSubmitted(true);
    } catch (err) {
      setSubmitError(
        err instanceof Error
          ? err.message
          : 'Could not send your message right now. Please email directly.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const githubHref = settings.githubUrl || PROFILE.githubUrl;
  const linkedinHref = settings.linkedinUrl || PROFILE.linkedinUrl;
  const resumeHref = resolveAssetUrl(settings.resumeUrl || PROFILE.resumePdfUrl);
  const isExternalResume = /^https?:\/\//i.test(resumeHref);

  return (
    <section id="contact" className="relative py-24 sm:py-32">
      <div className="mx-auto max-w-[1240px] px-4 sm:px-6 lg:px-8">
        {/* Dramatic Split Editorial Headline Flanking the Backdrop Portrait */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 'some', margin: '0px 0px 120px 0px' }}
          transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
          className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-end pb-12"
        >
          <div className="lg:col-span-6">
            <p className="text-xs font-medium text-blue-400">Let’s Talk</p>
            <h2
              className="mt-2 font-display font-bold tracking-tight text-white leading-[1.02]"
              style={{
                fontSize: 'clamp(2.5rem, 5vw, 4.25rem)',
                textWrap: 'balance',
              }}
            >
              Ready to build something great?
            </h2>
          </div>

          <div className="lg:col-span-6 lg:text-right flex flex-col lg:items-end">
            <p className="max-w-md text-sm sm:text-base leading-relaxed text-slate-300">
              Open to software developer internships, UI/UX & full-stack collaborations, and
              student engineering projects. Send a note below and it goes straight to my Owner
              Studio inbox.
            </p>
          </div>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Direct Channels Card */}
          <div className="glass-panel-strong lg:col-span-4 rounded-2xl p-6 sm:p-8">
            <p className="font-mono text-xs font-semibold tracking-[0.14em] text-blue-400">
              {PROFILE.brandName} · DIRECT CHANNELS
            </p>
            <p className="mt-2 font-display text-xl font-semibold text-white">
              {PROFILE.fullName}
            </p>
            <p className="mt-1 text-xs text-slate-400">{PROFILE.location}</p>

            {/* Quick Action Buttons: Copy Email & Download CV */}
            <div className="mt-5 flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={handleCopyEmail}
                className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3.5 py-2 text-xs font-semibold text-white hover:bg-white/10 transition-colors min-h-[40px]"
              >
                {emailCopied ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-blue-400" aria-hidden="true" />
                    <span>Email Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5 text-slate-300" aria-hidden="true" />
                    <span>Copy Email</span>
                  </>
                )}
              </button>

              <a
                href={resumeHref}
                download={isExternalResume ? undefined : 'Alexander-G-Banton-CV.pdf'}
                target={isExternalResume ? '_blank' : undefined}
                rel={isExternalResume ? 'noopener noreferrer' : undefined}
                className="inline-flex items-center gap-1.5 rounded-xl border border-blue-500/35 bg-blue-500/12 px-3.5 py-2 text-xs font-semibold text-blue-300 hover:bg-blue-500/20 transition-colors min-h-[40px]"
              >
                <FileDown className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{settings.resumeLabel || 'Download CV'}</span>
              </a>

              <button
                type="button"
                onClick={onOpenResume}
                className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-xs font-medium text-slate-300 hover:bg-white/10 hover:text-white transition-colors min-h-[40px]"
              >
                <span>Preview CV</span>
              </button>
            </div>

            <div className="mt-6 space-y-2 border-t border-white/10 pt-5 text-sm">
              <a
                href={`https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(
                  PROFILE.email
                )}&su=${encodeURIComponent(`Project Inquiry — ${PROFILE.brandName}`)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between py-2 text-slate-200 hover:text-blue-400 transition-colors"
              >
                <span className="inline-flex items-center gap-2 font-medium truncate">
                  <Mail className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span className="truncate">{PROFILE.email}</span>
                </span>
                <ArrowUpRight className="h-4 w-4 shrink-0" aria-hidden="true" />
              </a>

              {githubHref && (
                <a
                  href={githubHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between py-2 text-slate-300 hover:text-blue-400 transition-colors"
                >
                  <span>GitHub Profile</span>
                  <ArrowUpRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                </a>
              )}

              {linkedinHref && (
                <a
                  href={linkedinHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between py-2 text-slate-300 hover:text-blue-400 transition-colors"
                >
                  <span>LinkedIn</span>
                  <ArrowUpRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                </a>
              )}
            </div>
          </div>

          {/* Frosted Contact Form */}
          <div className="lg:col-span-8">
            <form
              onSubmit={handleSubmit}
              noValidate
              className="glass-panel-strong rounded-2xl p-6 sm:p-8"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label
                    htmlFor="contact-name"
                    className="block text-xs font-semibold text-slate-200"
                  >
                    Your Name
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    value={form.senderName}
                    onChange={(e) => setForm({ ...form, senderName: e.target.value })}
                    placeholder="e.g., Marco Reyes"
                    className="mt-1.5 w-full rounded-xl border border-white/15 bg-[#050811]/75 px-4 py-3 text-sm text-white placeholder:text-slate-500"
                  />
                  {errors.senderName && (
                    <p role="alert" className="mt-1.5 text-xs font-medium text-red-400">
                      {errors.senderName}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="contact-email"
                    className="block text-xs font-semibold text-slate-200"
                  >
                    Email Address
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    value={form.senderEmail}
                    onChange={(e) => setForm({ ...form, senderEmail: e.target.value })}
                    placeholder="you@company.com"
                    className="mt-1.5 w-full rounded-xl border border-white/15 bg-[#050811]/75 px-4 py-3 text-sm text-white placeholder:text-slate-500"
                  />
                  {errors.senderEmail && (
                    <p role="alert" className="mt-1.5 text-xs font-medium text-red-400">
                      {errors.senderEmail}
                    </p>
                  )}
                </div>
              </div>

              <div className="mt-5">
                <label
                  htmlFor="contact-subject"
                  className="block text-xs font-semibold text-slate-200"
                >
                  Subject
                </label>
                <input
                  id="contact-subject"
                  type="text"
                  value={form.subject}
                  onChange={(e) => setForm({ ...form, subject: e.target.value })}
                  placeholder="Internship inquiry, web project, or collaboration"
                  className="mt-1.5 w-full rounded-xl border border-white/15 bg-[#050811]/75 px-4 py-3 text-sm text-white placeholder:text-slate-500"
                />
                {errors.subject && (
                  <p role="alert" className="mt-1.5 text-xs font-medium text-red-400">
                    {errors.subject}
                  </p>
                )}
              </div>

              <div className="mt-5">
                <label
                  htmlFor="contact-message"
                  className="block text-xs font-semibold text-slate-200"
                >
                  Message
                </label>
                <textarea
                  id="contact-message"
                  rows={4}
                  value={form.message}
                  onChange={(e) => setForm({ ...form, message: e.target.value })}
                  placeholder="Share a brief overview of your project, timeline, or opportunity..."
                  className="mt-1.5 w-full rounded-xl border border-white/15 bg-[#050811]/75 px-4 py-3 text-sm text-white placeholder:text-slate-500"
                />
                {errors.message && (
                  <p role="alert" className="mt-1.5 text-xs font-medium text-red-400">
                    {errors.message}
                  </p>
                )}
              </div>

              {submitError && (
                <p
                  role="alert"
                  className="mt-4 rounded-xl border border-red-500/30 bg-red-950/50 px-4 py-3 text-xs font-medium text-red-300"
                >
                  {submitError}
                </p>
              )}

              {submitted && (
                <div
                  role="status"
                  className="mt-4 flex items-center gap-2 rounded-xl border border-blue-500/30 bg-blue-950/50 px-4 py-3 text-xs font-medium text-blue-200"
                >
                  <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>Message delivered to Alexander’s inbox. Thank you for reaching out.</span>
                </div>
              )}

              <div className="mt-6 flex items-center justify-end">
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center gap-2 rounded-full bg-[#2563EB] px-6 py-3 text-sm font-semibold text-white hover:bg-[#1D4ED8] disabled:opacity-60 transition-colors min-h-[44px]"
                >
                  <span>{submitting ? 'Sending...' : 'Send Inquiry'}</span>
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
