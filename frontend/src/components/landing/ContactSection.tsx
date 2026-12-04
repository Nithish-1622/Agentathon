import React, { useState } from 'react';
import { ArrowRight, CheckCircle, Phone, Send } from '@/components/ui/google-material-icons';
import { motion } from 'motion/react';
import { apiClient } from '../../api/client';
import { STUDENT_COORDINATORS } from '../../config/contact';
import { ContactGlobe } from './ContactGlobe';

const smoothEase = [0.25, 0.1, 0.25, 1] as const;

export const ContactSection: React.FC = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');

  const [isSending, setIsSending] = useState(false);
  const [responseMsg, setResponseMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setIsSending(true);
      setResponseMsg(null);
      const res = await apiClient.post('/public/contact', { name, email, subject, message });
      if (res.data.success) {
        setResponseMsg({ type: 'success', text: res.data.message || 'Thank you! Your message has been sent successfully.' });
        setName('');
        setEmail('');
        setSubject('');
        setMessage('');
      } else {
        setResponseMsg({ type: 'error', text: res.data.error || 'Failed to send message.' });
      }
    } catch (err: any) {
      setResponseMsg({ type: 'error', text: err.response?.data?.error || 'Error sending message. Please try again.' });
    } finally {
      setIsSending(false);
    }
  };

  return (
    <section
      id="contact"
      className="relative isolate scroll-mt-20 overflow-hidden border-t border-white/10 bg-black text-white py-20 sm:py-24"
    >
      <div aria-hidden="true" className="pointer-events-none absolute -left-32 top-20 h-80 w-80 rounded-full bg-red-600/15 blur-3xl" />
      <div aria-hidden="true" className="pointer-events-none absolute -right-32 bottom-0 h-96 w-96 rounded-full bg-red-600/10 blur-3xl" />

      <div className="relative mx-auto max-w-7xl space-y-12 px-4 sm:px-6 lg:px-8">
        <motion.header
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.35 }}
          transition={{ duration: 0.7, ease: smoothEase }}
          className="mx-auto max-w-2xl space-y-4 text-center"
        >
          <p className="text-xs font-bold uppercase tracking-[0.22em] text-red-500">Meet our Crew</p>
          <h2
            className="text-4xl font-bold tracking-tight text-white sm:text-5xl lg:text-6xl"
            style={{ fontFamily: '"Space Grotesk", sans-serif' }}
          >
            Meet Our <span className="text-red-500">Crew</span>
          </h2>
          <p className="mx-auto max-w-xl text-sm leading-relaxed text-neutral-400 sm:text-base" style={{ fontFamily: '"DM Sans", sans-serif' }}>
            Questions about registration, submissions, or the event? Reach our student crew or send us a message.
          </p>
        </motion.header>

        <div className="mx-auto grid max-w-6xl grid-cols-1 items-start gap-8 lg:grid-cols-2 lg:gap-12">
          <motion.div
            initial={{ opacity: 0, x: -18 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.75, delay: 0.08, ease: smoothEase }}
            className="flex flex-col gap-6"
          >
            <div className="space-y-2">
              <h3 className="text-xl font-bold text-white sm:text-2xl" style={{ fontFamily: '"Space Grotesk", sans-serif' }}>
                Get in touch
              </h3>
              <p className="max-w-md text-sm leading-relaxed text-neutral-400" style={{ fontFamily: '"DM Sans", sans-serif' }}>
                Call a student coordinator for help with team registration, eligibility, or event information.
              </p>
            </div>

            <div className="flex flex-col gap-3">
              {STUDENT_COORDINATORS.map(({ name, phone }, index) => (
                <motion.a
                  key={phone}
                  href={`tel:${phone.replace(/\s/g, '')}`}
                  aria-label={`Call ${name} at ${phone}`}
                  initial={{ opacity: 0, x: -10 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true, amount: 0.4 }}
                  transition={{ duration: 0.45, delay: 0.16 + index * 0.1, ease: smoothEase }}
                  whileHover={{ x: 4, scale: 1.01 }}
                  className="group flex items-center gap-3 rounded-xl border border-red-200/80 bg-white/80 p-4 shadow-sm shadow-red-950/5 backdrop-blur-sm transition-colors hover:border-red-400 hover:bg-white"
                >
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-lg border border-red-200 bg-red-50 text-[#d92833] transition-colors group-hover:bg-red-100">
                    <Phone className="size-4" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-[10px] font-bold uppercase tracking-[0.16em] text-red-700">
                      Student Coordinator
                    </span>
                    <span className="mt-0.5 block truncate text-sm font-bold text-slate-900">{name}</span>
                  </span>
                  <span className="whitespace-nowrap text-xs font-semibold tabular-nums text-slate-600">{phone}</span>
                  <ArrowRight className="size-4 shrink-0 text-red-500 transition-transform group-hover:translate-x-1" />
                </motion.a>
              ))}
            </div>

            <motion.div
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.7, delay: 0.2, ease: smoothEase }}
              className="relative overflow-hidden rounded-2xl border border-red-200/70 bg-gradient-to-br from-white/40 to-red-100/40 px-4 pt-2"
            >
              <ContactGlobe />
              <p className="relative z-10 mt-2 pb-4 text-center text-[10px] font-semibold uppercase tracking-[0.2em] text-red-700/80">
                Sri Eshwar College of Engineering · Coimbatore
              </p>
            </motion.div>
          </motion.div>

          <motion.form
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.75, delay: 0.16, ease: smoothEase }}
            onSubmit={handleSubmit}
            className="flex flex-col gap-5 rounded-2xl border border-red-200/80 bg-white/90 p-6 shadow-xl shadow-red-950/5 backdrop-blur-sm sm:p-8"
          >
            <div>
              <h3 className="text-lg font-bold text-slate-900 sm:text-xl" style={{ fontFamily: '"Space Grotesk", sans-serif' }}>
                Send us a message
              </h3>
              <p className="mt-1 text-sm text-slate-500" style={{ fontFamily: '"DM Sans", sans-serif' }}>
                We’ll get back to you as soon as we can.
              </p>
            </div>

            <div aria-hidden="true" className="h-px w-full bg-red-200" />

            {responseMsg && (
              <div
                role={responseMsg.type === 'error' ? 'alert' : 'status'}
                className={`flex items-center gap-3 rounded-lg border p-3 text-sm font-semibold ${
                  responseMsg.type === 'success'
                    ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                    : 'border-rose-200 bg-rose-50 text-rose-700'
                }`}
              >
                {responseMsg.type === 'success' && <CheckCircle className="size-4 shrink-0" />}
                <span>{responseMsg.text}</span>
              </div>
            )}

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="flex flex-col gap-2">
                <label htmlFor="contact-name" className="text-xs font-bold uppercase tracking-wider text-slate-600">
                  Your Name *
                </label>
                <input
                  id="contact-name"
                  type="text"
                  required
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  placeholder="Arjun Vikram"
                  className="w-full rounded-lg border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-red-500 focus:bg-white focus:ring-2 focus:ring-red-500/15"
                />
              </div>

              <div className="flex flex-col gap-2">
                <label htmlFor="contact-email" className="text-xs font-bold uppercase tracking-wider text-slate-600">
                  Email Address *
                </label>
                <input
                  id="contact-email"
                  type="email"
                  required
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="you@sece.ac.in"
                  className="w-full rounded-lg border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-red-500 focus:bg-white focus:ring-2 focus:ring-red-500/15"
                />
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <label htmlFor="contact-subject" className="text-xs font-bold uppercase tracking-wider text-slate-600">
                Subject
              </label>
              <input
                id="contact-subject"
                type="text"
                value={subject}
                onChange={(event) => setSubject(event.target.value)}
                placeholder="How can we help?"
                className="w-full rounded-lg border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-red-500 focus:bg-white focus:ring-2 focus:ring-red-500/15"
              />
            </div>

            <div className="flex flex-col gap-2">
              <label htmlFor="contact-message" className="text-xs font-bold uppercase tracking-wider text-slate-600">
                Message *
              </label>
              <textarea
                id="contact-message"
                required
                rows={5}
                value={message}
                onChange={(event) => setMessage(event.target.value)}
                placeholder="Tell us what you need help with..."
                className="w-full resize-y rounded-lg border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-red-500 focus:bg-white focus:ring-2 focus:ring-red-500/15"
              />
            </div>

            <button
              type="submit"
              disabled={isSending}
              className="group inline-flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-[#b91c1c] px-6 text-sm font-bold text-white shadow-lg shadow-red-950/15 transition hover:bg-[#951d24] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <Send className="size-4" />
              <span>{isSending ? 'Sending...' : 'Send Message'}</span>
              <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
            </button>
          </motion.form>
        </div>
      </div>
    </section>
  );
};
