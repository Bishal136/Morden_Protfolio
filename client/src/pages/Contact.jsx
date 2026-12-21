import React, { useState, useRef, useEffect } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  ArrowRight,
  ArrowUpRight,
  ArrowDown,
  CheckCircle2,
  AlertCircle,
  FileText,
  Mail,
} from 'lucide-react';
import { GithubIcon, LinkedinIcon, FacebookIcon } from '../components/common/SocialIcons';
import SectionNavigator from '../components/common/SectionNavigator';
import { useGetProfileQuery } from '../features/profile/profileApiSlice';
import { useSendMessageMutation } from '../features/messages/messagesApiSlice';
import useDocumentTitle from '../hooks/useDocumentTitle';
import siteConfig from '../config/siteConfig';
import {
  APPLE_SPRING_SNAPPY,
  cardDepthReveal,
  heroMaskReveal,
  staggerGrid,
} from '../utils/appleMotion';

const MotionDiv = motion.div;
const MotionButton = motion.button;
const MotionSpan = motion.span;

const INPUT_BASE_CLASS =
  'w-full px-3.5 py-2.5 bg-[#F5F5F7]/75 border rounded-[11px] text-[14px] text-[#1D1D1F] placeholder-[#86868B] focus:bg-white focus-visible:outline-none focus-visible:ring-4 transition-all duration-150';

const INPUT_DEFAULT_BORDER =
  'border-black/[0.08] hover:border-black/[0.16] focus:border-[#0071E3] focus-visible:ring-[#0071E3]/12';

const INPUT_ERROR_BORDER =
  'border-rose-400 focus:border-rose-500 focus-visible:ring-rose-500/15';

const formatChannelHost = (url) => {
  if (!url || typeof url !== 'string') return '';
  return url
    .replace(/^https?:\/\//i, '')
    .replace(/^www\./i, '')
    .replace(/\/+$/, '');
};

const validateContactForm = (formState) => {
  const errs = {};
  const trimmedName = formState.name.trim();
  const trimmedEmail = formState.email.trim();
  const trimmedSubject = formState.subject.trim();
  const trimmedMessage = formState.message.trim();

  if (!trimmedName) {
    errs.name = 'Please enter your name.';
  } else if (trimmedName.length > 100) {
    errs.name = 'Name cannot exceed 100 characters.';
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!trimmedEmail || !emailRegex.test(trimmedEmail)) {
    errs.email = 'Please enter a valid email address.';
  }

  if (trimmedSubject.length > 200) {
    errs.subject = 'Subject cannot exceed 200 characters.';
  }

  if (!trimmedMessage || trimmedMessage.length < 10) {
    errs.message = 'Please write a message of at least 10 characters.';
  } else if (trimmedMessage.length > 3000) {
    errs.message = 'Message cannot exceed 3000 characters.';
  }

  return errs;
};

/**
 * Inline animated validation error label
 */
const FieldError = ({ id, message, shouldReduceMotion }) => (
  <AnimatePresence>
    {message && (
      <MotionSpan
        id={id}
        initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -4 }}
        animate={shouldReduceMotion ? { opacity: 1 } : { opacity: 1, y: 0 }}
        exit={{ opacity: 0 }}
        transition={APPLE_SPRING_SNAPPY}
        className="text-[11.5px] text-rose-600 flex items-center gap-1 mt-1.5 font-medium"
      >
        <AlertCircle size={12} className="shrink-0" />
        <span>{message}</span>
      </MotionSpan>
    )}
  </AnimatePresence>
);

/**
 * Left Panel inside 03 / Contact Workspace Card
 * Uses a single Apple inset grouped list instead of nested card boxes
 */
const DirectChannelsPanel = ({ channels }) => (
  <div className="lg:col-span-5 bg-[#F5F5F7]/75 lg:border-r lg:border-black/[0.06] border-b lg:border-b-0 border-black/[0.06] p-6 sm:p-8 flex flex-col justify-between gap-6 min-w-0">
    <div className="space-y-5">
      <div>
        <h2 className="font-display text-[18px] font-bold tracking-[-0.02em] text-[#1D1D1F]">
          Direct channels
        </h2>
        <p className="text-[13.5px] text-[#515154] leading-[1.58] mt-1.5">
          Reach out directly by email or connect through verified profiles. Typical reply within 24 hours.
        </p>
      </div>

      {/* Unified Apple Inset Grouped Channel Container */}
      <div className="rounded-[16px] bg-white border border-black/[0.06] shadow-[0_1px_3px_rgba(15,23,42,0.04)] divide-y divide-black/[0.06] overflow-hidden">
        {channels.map((channel) => (
          <a
            key={channel.label}
            href={channel.href}
            {...(channel.external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
            className="group px-4 py-3.5 flex items-center justify-between gap-3 hover:bg-[#F5F5F7]/70 active:bg-[#ECEDF1]/80 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#0071E3]"
          >
            <div className="flex items-center gap-3 min-w-0">
              <span className="text-[#424245] group-hover:text-[#1D1D1F] transition-colors shrink-0">
                {channel.icon}
              </span>
              <div className="min-w-0">
                <span className="font-display text-[13.5px] font-semibold text-[#1D1D1F] group-hover:text-[#0066CC] transition-colors block leading-tight">
                  {channel.label}
                </span>
                <span className="text-[12px] text-[#6E6E73] truncate block mt-0.5">
                  {channel.sublabel}
                </span>
              </div>
            </div>

            {channel.isDownload ? (
              <ArrowDown
                size={15}
                aria-hidden="true"
                className="text-[#86868B] group-hover:text-[#0066CC] group-hover:translate-y-0.5 transition-all shrink-0"
              />
            ) : (
              <ArrowUpRight
                size={15}
                aria-hidden="true"
                className="text-[#86868B] group-hover:text-[#0066CC] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all shrink-0"
              />
            )}
          </a>
        ))}
      </div>
    </div>

    <div className="pt-3 border-t border-black/[0.06]">
      <span className="text-[12px] font-medium text-[#6E6E73] block">
        Asia / Dhaka (UTC+6) · Remote worldwide
      </span>
    </div>
  </div>
);

/**
 * Right Panel inside 03 / Contact Workspace Card
 */
const DirectMessageFormPanel = ({
  formState,
  errors,
  sending,
  submitted,
  serverError,
  onChange,
  onSubmit,
  shouldReduceMotion,
}) => (
  <div className="lg:col-span-7 bg-white p-6 sm:p-8 flex flex-col justify-between min-w-0">
    <div>
      <h2 className="font-display text-[19px] font-bold tracking-[-0.02em] text-[#1D1D1F]">
        Send a message
      </h2>
      <p className="text-[13.5px] text-[#6E6E73] mt-1">
        Fill out the form below and it goes directly to my inbox.
      </p>

      <AnimatePresence mode="wait">
        {submitted && (
          <MotionDiv
            key="contact-success"
            role="status"
            aria-live="polite"
            initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -6 }}
            animate={shouldReduceMotion ? { opacity: 1 } : { opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={APPLE_SPRING_SNAPPY}
            className="mt-4 p-3.5 rounded-[14px] bg-emerald-50/90 border border-emerald-200/80 text-emerald-900 flex items-start gap-2.5"
          >
            <CheckCircle2 size={17} className="shrink-0 text-emerald-600 mt-0.5" />
            <div>
              <p className="text-[13px] font-semibold leading-snug">
                Message sent successfully
              </p>
              <p className="text-[12px] text-emerald-700 mt-0.5 leading-relaxed">
                Thank you for reaching out. Bishal will review your message and reply within 24 hours.
              </p>
            </div>
          </MotionDiv>
        )}

        {serverError && (
          <MotionDiv
            key="contact-error"
            role="alert"
            initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -6 }}
            animate={shouldReduceMotion ? { opacity: 1 } : { opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={APPLE_SPRING_SNAPPY}
            className="mt-4 p-3.5 rounded-[14px] bg-rose-50 border border-rose-200 text-rose-800 text-[12.5px] flex items-center gap-2.5"
          >
            <AlertCircle size={17} className="shrink-0 text-rose-600" />
            <span>{serverError}</span>
          </MotionDiv>
        )}
      </AnimatePresence>

      <form onSubmit={onSubmit} className="mt-5 space-y-4" noValidate>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label
              htmlFor="contact-name"
              className="block text-[12.5px] font-medium text-[#1D1D1F] mb-1.5"
            >
              Name
            </label>
            <input
              id="contact-name"
              type="text"
              name="name"
              placeholder="Your name"
              value={formState.name}
              onChange={onChange}
              aria-invalid={Boolean(errors.name)}
              aria-describedby={errors.name ? 'contact-name-error' : undefined}
              className={`${INPUT_BASE_CLASS} ${
                errors.name ? INPUT_ERROR_BORDER : INPUT_DEFAULT_BORDER
              }`}
            />
            <FieldError
              id="contact-name-error"
              message={errors.name}
              shouldReduceMotion={shouldReduceMotion}
            />
          </div>

          <div>
            <label
              htmlFor="contact-email"
              className="block text-[12.5px] font-medium text-[#1D1D1F] mb-1.5"
            >
              Email
            </label>
            <input
              id="contact-email"
              type="email"
              name="email"
              placeholder="you@company.com"
              value={formState.email}
              onChange={onChange}
              aria-invalid={Boolean(errors.email)}
              aria-describedby={errors.email ? 'contact-email-error' : undefined}
              className={`${INPUT_BASE_CLASS} ${
                errors.email ? INPUT_ERROR_BORDER : INPUT_DEFAULT_BORDER
              }`}
            />
            <FieldError
              id="contact-email-error"
              message={errors.email}
              shouldReduceMotion={shouldReduceMotion}
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="contact-subject"
            className="block text-[12.5px] font-medium text-[#1D1D1F] mb-1.5"
          >
            Subject
          </label>
          <input
            id="contact-subject"
            type="text"
            name="subject"
            placeholder="Role, project scope, or quick intro"
            value={formState.subject}
            onChange={onChange}
            aria-invalid={Boolean(errors.subject)}
            aria-describedby={errors.subject ? 'contact-subject-error' : undefined}
            className={`${INPUT_BASE_CLASS} ${
              errors.subject ? INPUT_ERROR_BORDER : INPUT_DEFAULT_BORDER
            }`}
          />
          <FieldError
            id="contact-subject-error"
            message={errors.subject}
            shouldReduceMotion={shouldReduceMotion}
          />
        </div>

        <div>
          <label
            htmlFor="contact-message"
            className="block text-[12.5px] font-medium text-[#1D1D1F] mb-1.5"
          >
            Message
          </label>
          <textarea
            id="contact-message"
            name="message"
            rows={4}
            placeholder="Share a brief overview of your team, timeline, or what you're building..."
            value={formState.message}
            onChange={onChange}
            aria-invalid={Boolean(errors.message)}
            aria-describedby={errors.message ? 'contact-message-error' : undefined}
            className={`${INPUT_BASE_CLASS} resize-none ${
              errors.message ? INPUT_ERROR_BORDER : INPUT_DEFAULT_BORDER
            }`}
          />
          <FieldError
            id="contact-message-error"
            message={errors.message}
            shouldReduceMotion={shouldReduceMotion}
          />
        </div>

        {/* Bottom Note + Primary Send Pill CTA */}
        <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <span className="text-[12px] font-medium text-[#6E6E73]">
            Direct inbox delivery · Replies within 24h
          </span>

          <MotionButton
            type="submit"
            disabled={sending}
            whileTap={shouldReduceMotion || sending ? undefined : { scale: 0.97 }}
            transition={APPLE_SPRING_SNAPPY}
            className="h-[44px] px-7 rounded-full apple-glossy-pill-dark disabled:opacity-60 text-white text-[13.5px] font-medium inline-flex items-center justify-center gap-2 shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0071E3]"
          >
            <span>{sending ? 'Sending...' : 'Send message'}</span>
            <ArrowRight size={15} aria-hidden="true" />
          </MotionButton>
        </div>
      </form>
    </div>
  </div>
);

export const Contact = () => {
  useDocumentTitle('Contact | Bishal Biswas — Full-Stack MERN Developer');

  const shouldReduceMotion = useReducedMotion();
  const { data: profile } = useGetProfileQuery();
  const email = profile?.socialLinks?.email || siteConfig.email;
  const github = profile?.socialLinks?.github || siteConfig.socialLinks.github;
  const linkedin = profile?.socialLinks?.linkedin || siteConfig.socialLinks.linkedin;
  const facebook = profile?.socialLinks?.facebook || siteConfig.socialLinks.facebook;
  const resumeUrl = profile?.resumeUrl || siteConfig.resumeUrl;

  const [sendMessage, { isLoading: sending }] = useSendMessageMutation();

  const [formState, setFormState] = useState({
    name: '',
    email: '',
    subject: '',
    message: '',
  });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const submitTimerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (submitTimerRef.current) clearTimeout(submitTimerRef.current);
    };
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormState((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationErrors = validateContactForm(formState);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setServerError('');

    try {
      await sendMessage({
        name: formState.name.trim(),
        email: formState.email.trim(),
        subject: formState.subject.trim() || 'General Inquiry',
        message: formState.message.trim(),
      }).unwrap();

      setSubmitted(true);
      setFormState({ name: '', email: '', subject: '', message: '' });
      if (submitTimerRef.current) clearTimeout(submitTimerRef.current);
      submitTimerRef.current = setTimeout(() => setSubmitted(false), 9000);
    } catch (err) {
      setServerError(
        err?.data?.message ||
          'Failed to dispatch message. Please try again or reach out directly via email.'
      );
    }
  };

  const channels = [
    email && {
      label: 'Primary Email',
      sublabel: email,
      href: `mailto:${email}`,
      icon: <Mail size={16} />,
      external: false,
      isDownload: false,
    },
    github && {
      label: 'GitHub',
      sublabel: formatChannelHost(github),
      href: github,
      icon: <GithubIcon size={16} />,
      external: true,
      isDownload: false,
    },
    linkedin && {
      label: 'LinkedIn',
      sublabel: formatChannelHost(linkedin),
      href: linkedin,
      icon: <LinkedinIcon size={16} />,
      external: true,
      isDownload: false,
    },
    facebook && {
      label: 'Facebook',
      sublabel: formatChannelHost(facebook),
      href: facebook,
      icon: <FacebookIcon size={16} />,
      external: true,
      isDownload: false,
    },
    resumeUrl && {
      label: 'Resume',
      sublabel: 'Curriculum Vitae (PDF)',
      href: resumeUrl,
      icon: <FileText size={16} />,
      external: true,
      isDownload: true,
    },
  ].filter(Boolean);

  return (
    <div className="w-full overflow-x-clip">
      <SectionNavigator />

      {/* =========================================================
          BAND 1 — 02 / CONTACT HERO (PURE #FFFFFF)
          ========================================================= */}
      <section className="w-full bg-white">
        <div className="max-w-[1160px] mx-auto px-5 pt-[26px] md:pt-[40px] pb-8 md:pb-10">
          <MotionDiv
            variants={staggerGrid(0.06, 0.02)}
            initial="hidden"
            animate="visible"
            className="max-w-[62ch]"
          >
            <motion.span
              variants={heroMaskReveal(0)}
              className="font-sans text-[11px] md:text-[12px] font-semibold tracking-[0.14em] uppercase text-[#0066CC] block"
            >
              CONTACT
            </motion.span>
            <motion.h1
              variants={heroMaskReveal(0.05)}
              className="font-display text-[32px] sm:text-[42px] md:text-[46px] font-extrabold tracking-[-0.036em] leading-[1.08] text-[#1D1D1F] mt-1.5"
            >
              Get in touch
            </motion.h1>
            <motion.p
              variants={heroMaskReveal(0.09)}
              className="text-[15px] md:text-[16px] text-[#6E6E73] leading-[1.58] tracking-[-0.005em] mt-2.5"
            >
              Open to full-stack engineering roles, technical consulting, and select product builds.
            </motion.p>
          </MotionDiv>
        </div>
      </section>

      {/* =========================================================
          BAND 2 — 03 / CONTACT WORKSPACE CARD (#F5F5F7 SOLID)
          ========================================================= */}
      <section className="w-full bg-[#F5F5F7] border-t border-black/[0.05] py-10 md:py-12">
        <div className="max-w-[1160px] mx-auto px-5">
          <MotionDiv
            variants={cardDepthReveal(0.04)}
            initial="hidden"
            animate="visible"
            className="apple-glossy-card rounded-[22px] md:rounded-[24px] overflow-hidden"
          >
            <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
              <DirectChannelsPanel channels={channels} />
              <DirectMessageFormPanel
                formState={formState}
                errors={errors}
                sending={sending}
                submitted={submitted}
                serverError={serverError}
                onChange={handleChange}
                onSubmit={handleSubmit}
                shouldReduceMotion={shouldReduceMotion}
              />
            </div>
          </MotionDiv>
        </div>
      </section>
    </div>
  );
};

export default Contact;
