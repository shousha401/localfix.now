import { type CSSProperties, type FormEvent, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { MessageCircle, Mail, Clock } from 'lucide-react';
import { trackEvent } from '../lib/analytics';
import { useReveal } from '../lib/useReveal';
import StickyContactBar from '../components/StickyContactBar';

// Name of the hidden anti-spam field. Keep it a meaningless token: browser
// autofill fills hidden fields whose name looks like a real one (it filled
// "company-website" with the visitor's company name), and the server then
// drops the message as spam.
const HONEYPOT_NAME = 'lf_t9';

/** True when the browser's autofill put the field's current value there. */
function isAutofilled(el: HTMLInputElement): boolean {
  // Each selector in its own try: an unsupported one throws.
  try {
    if (el.matches(':autofill')) return true;
  } catch {
    // not supported
  }
  try {
    if (el.matches(':-webkit-autofill')) return true;
  } catch {
    // not supported
  }
  return false;
}

export default function ContactFooterSection() {
  const navigate = useNavigate();
  const sectionRef = useRef<HTMLElement>(null);
  const leftRef = useRef<HTMLDivElement>(null);
  const rightRef = useRef<HTMLDivElement>(null);
  const [status, setStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');
  const [errorMessage, setErrorMessage] = useState<string>('');

  // The two columns slide in from either side as the section scrolls in
  // (trigger: section top at 80% of the viewport). Markup ships visible, so
  // the contact info is never hidden for crawlers or no-JS visitors; see
  // useReveal for when anything is hidden at all.
  useReveal(
    sectionRef,
    [
      { ref: leftRef, from: 'left' },
      { ref: rightRef, from: 'right' },
    ],
    { start: 0.8, duration: 0.8 },
  );

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setStatus('submitting');
    setErrorMessage('');

    const formData = new FormData(e.currentTarget);
    // Nobody can reach the honeypot by hand, so a value there means a bot or
    // the browser's autofill, and autofill is not a bot: send it empty then.
    // Checked here, synchronously, while the autofill state is still current.
    const honeypotInput = e.currentTarget.elements.namedItem(HONEYPOT_NAME);
    const honeypotValue = formData.get(HONEYPOT_NAME);
    const honeypot =
      honeypotInput instanceof HTMLInputElement && isAutofilled(honeypotInput) ? '' : honeypotValue;
    const payload = {
      name: formData.get('name'),
      business: formData.get('business'),
      contact: formData.get('contact'),
      website: formData.get('website'),
      need: formData.get('need'),
      message: formData.get('message'),
      honeypot,
    };

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = (await response.json()) as { error?: string; ok?: boolean };

      if (!response.ok) {
        setStatus('error');
        setErrorMessage(data.error || 'Something went wrong. Please try again.');
        return;
      }

      if (data.ok === true) {
        // Lead event: only the form id, the chosen option, whether a website
        // was given, and the page. Never anything the visitor typed. Skipped
        // when the honeypot was sent filled: the server dropped that message,
        // so it is not a lead.
        if (!honeypot) {
          const need = formData.get('need');
          const website = formData.get('website');
          trackEvent('generate_lead', {
            form_id: 'contact',
            need: typeof need === 'string' && need ? need : 'not_selected',
            has_website: typeof website === 'string' && website.trim().length > 0,
            page_path: window.location.pathname,
          });
        }
        navigate('/thank-you');
      } else {
        setStatus('error');
        setErrorMessage('Something went wrong. Please try again.');
      }
    } catch {
      setStatus('error');
      setErrorMessage('Network error. Please try again or text me at (559) 389-8850.');
    }
  }

  const inputStyle: CSSProperties = {
    fontFamily: "'Inter', system-ui, -apple-system, 'Segoe UI', Arial, sans-serif",
    background: 'var(--lf-surface)',
    border: '1px solid var(--lf-line)',
    borderRadius: '8px',
    padding: '12px 16px',
    fontSize: '0.9375rem',
    color: 'var(--lf-body)',
    width: '100%',
    outline: 'none',
    transition: 'border-color 0.2s ease, box-shadow 0.2s ease',
  };

  const labelStyle: CSSProperties = {
    fontFamily: "'Inter', system-ui, -apple-system, 'Segoe UI', Arial, sans-serif",
    fontSize: '0.8125rem',
    fontWeight: 600,
    color: 'var(--lf-ink)',
  };

  return (
    <>
    <section
      ref={sectionRef}
      id="contact"
      style={{
        background: 'var(--lf-surface)',
        padding: 'clamp(4rem, 8vh, 6rem) 24px 3rem',
        // The columns slide in from ±30px, which is wider than the 24px side
        // padding; clip (not hidden) so the pre-animation offset can't widen
        // the page without turning the section into a scroll container.
        overflowX: 'clip',
      }}
    >
      <div className="mx-auto" style={{ maxWidth: '1200px' }}>
        {/* Two-column layout */}
        <div className="grid gap-16 md:grid-cols-2">
          {/* Left column */}
          <div ref={leftRef}>
            <h2
              style={{
                fontFamily: "'Newsreader', Georgia, 'Times New Roman', serif",
                fontWeight: 600,
                fontSize: 'clamp(1.75rem, 3vw, 2.25rem)',
                color: 'var(--lf-ink)',
                letterSpacing: '-0.01em',
                lineHeight: 1.15,
              }}
            >
              Ready when you are.
            </h2>
            <p
              className="mt-4"
              style={{
                fontFamily: "'Inter', system-ui, -apple-system, 'Segoe UI', Arial, sans-serif",
                fontSize: '1rem',
                color: 'var(--lf-muted)',
                maxWidth: '400px',
                lineHeight: 1.6,
              }}
            >
              Send a message and I’ll take a look at your website, workflow, or idea.
            </p>

            {/* Contact info */}
            <div className="mt-10 space-y-4">
              <a
                href="sms:+15593898850"
                className="flex items-center gap-3 transition-colors hover:text-lf-accent"
                style={{
                  fontFamily: "'Inter', system-ui, -apple-system, 'Segoe UI', Arial, sans-serif",
                  fontWeight: 500,
                  fontSize: '1.125rem',
                  color: 'var(--lf-ink)',
                  textDecoration: 'none',
                }}
              >
                <MessageCircle size={20} strokeWidth={1.5} style={{ color: 'var(--lf-accent)' }} />
                Text me: (559) 389-8850
              </a>
              <a
                href="mailto:eshousha@localfix.now"
                className="flex items-center gap-3 transition-colors hover:opacity-80"
                style={{
                  fontFamily: "'Inter', system-ui, -apple-system, 'Segoe UI', Arial, sans-serif",
                  fontSize: '1rem',
                  color: 'var(--lf-accent)',
                  textDecoration: 'none',
                }}
              >
                <Mail size={20} strokeWidth={1.5} style={{ color: 'var(--lf-accent)' }} />
                eshousha@localfix.now
              </a>
              <div
                className="flex items-center gap-3"
                style={{
                  fontFamily: "'Inter', system-ui, -apple-system, 'Segoe UI', Arial, sans-serif",
                  fontSize: '0.875rem',
                  color: 'var(--lf-muted)',
                }}
              >
                <Clock size={20} strokeWidth={1.5} style={{ color: 'var(--lf-muted)' }} />
                Mon–Sat, 8am–8pm PT
              </div>
              <a
                href="https://g.page/r/CXXJ44jnjdv3EAE/review"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-lg font-medium transition-all duration-200 hover:-translate-y-0.5"
                style={{
                  fontFamily: "'Inter', system-ui, -apple-system, 'Segoe UI', Arial, sans-serif",
                  fontSize: '0.875rem',
                  color: 'var(--lf-ink)',
                  background: 'var(--lf-surface)',
                  border: '1px solid var(--lf-line)',
                  padding: '8px 14px',
                  width: 'fit-content',
                }}
              >
                <svg width="14" height="14" viewBox="0 0 20 20" style={{ fill: 'var(--lf-accent)' }} aria-hidden="true">
                  <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                </svg>
                Leave a Google review
              </a>
            </div>
          </div>

          {/* Right column - Form */}
          <div ref={rightRef}>
            {status === 'success' ? (
              <div
                className="rounded-xl px-8 py-12 text-center"
                style={{
                  background: 'var(--lf-card)',
                  boxShadow: '0 4px 32px rgba(var(--lf-shadow-rgb), 0.08)',
                }}
              >
                <p
                  className="mb-3 text-xl font-medium text-lf-ink"
                  style={{
                    fontFamily: "'Inter', system-ui, -apple-system, 'Segoe UI', Arial, sans-serif",
                  }}
                >
                  Got it. I'll get back to you within 24 hours — usually same day.
                </p>
                <p
                  className="text-brand-warmgray"
                  style={{
                    fontFamily: "'Inter', system-ui, -apple-system, 'Segoe UI', Arial, sans-serif",
                  }}
                >
                  For anything urgent, text me at (559) 389-8850.
                </p>
              </div>
            ) : (
              <form
                id="review-form"
                // POST so a submit before the script has loaded can't put the
                // visitor's details into the page address (the default GET
                // would). No action on purpose: the endpoint is only reached
                // through the script, which keeps simple spam bots out.
                method="post"
                aria-labelledby="review-form-title"
                onSubmit={handleSubmit}
                className="flex flex-col gap-4 rounded-xl p-8"
                style={{
                  background: 'var(--lf-card)',
                  boxShadow: '0 4px 32px rgba(var(--lf-shadow-rgb), 0.08)',
                }}
              >
                <h3
                  id="review-form-title"
                  style={{
                    fontFamily: "'Newsreader', Georgia, 'Times New Roman', serif",
                    fontWeight: 600,
                    fontSize: '1.125rem',
                    color: 'var(--lf-ink)',
                    marginBottom: '0.5rem',
                  }}
                >
                  Send me a message
                </h3>
                {/* Honeypot. The data-* attributes keep password managers
                    (1Password, LastPass, Bitwarden, Dashlane) from filling it. */}
                <input
                  type="text"
                  name={HONEYPOT_NAME}
                  tabIndex={-1}
                  autoComplete="off"
                  aria-hidden="true"
                  data-1p-ignore=""
                  data-lpignore="true"
                  data-bwignore=""
                  data-form-type="other"
                  style={{
                    position: 'absolute',
                    left: '-10000px',
                    width: '1px',
                    height: '1px',
                    overflow: 'hidden',
                  }}
                />
                <label style={labelStyle} htmlFor="contact-name">
                  Name *
                </label>
                <input
                  id="contact-name"
                  type="text"
                  name="name"
                  placeholder="Your name"
                  autoComplete="name"
                  required
                  style={inputStyle}
                  onFocus={(e) => {
                    e.target.style.borderColor = 'var(--lf-accent)';
                    e.target.style.boxShadow = '0 0 0 3px rgba(var(--lf-accent-rgb), 0.15)';
                  }}
                  onBlur={(e) => {
                    e.target.style.borderColor = 'var(--lf-line)';
                    e.target.style.boxShadow = 'none';
                  }}
                />
                <label style={labelStyle} htmlFor="contact-business">
                  Business Name (optional)
                </label>
                <input
                  id="contact-business"
                  type="text"
                  name="business"
                  placeholder="Business name"
                  autoComplete="organization"
                  style={inputStyle}
                  onFocus={(e) => {
                    e.target.style.borderColor = 'var(--lf-accent)';
                    e.target.style.boxShadow = '0 0 0 3px rgba(var(--lf-accent-rgb), 0.15)';
                  }}
                  onBlur={(e) => {
                    e.target.style.borderColor = 'var(--lf-line)';
                    e.target.style.boxShadow = 'none';
                  }}
                />
                <label style={labelStyle} htmlFor="contact-info">
                  Email or Phone *
                </label>
                <input
                  id="contact-info"
                  type="text"
                  name="contact"
                  placeholder="Phone or email"
                  required
                  style={inputStyle}
                  onFocus={(e) => {
                    e.target.style.borderColor = 'var(--lf-accent)';
                    e.target.style.boxShadow = '0 0 0 3px rgba(var(--lf-accent-rgb), 0.15)';
                  }}
                  onBlur={(e) => {
                    e.target.style.borderColor = 'var(--lf-line)';
                    e.target.style.boxShadow = 'none';
                  }}
                />
                <label style={labelStyle} htmlFor="contact-website">
                  Your website (optional)
                </label>
                <input
                  id="contact-website"
                  type="text"
                  name="website"
                  inputMode="url"
                  autoCapitalize="none"
                  autoCorrect="off"
                  spellCheck={false}
                  placeholder="yourbusiness.com"
                  maxLength={200}
                  style={inputStyle}
                  onFocus={(e) => {
                    e.target.style.borderColor = 'var(--lf-accent)';
                    e.target.style.boxShadow = '0 0 0 3px rgba(var(--lf-accent-rgb), 0.15)';
                  }}
                  onBlur={(e) => {
                    e.target.style.borderColor = 'var(--lf-line)';
                    e.target.style.boxShadow = 'none';
                  }}
                />
                <label style={labelStyle} htmlFor="contact-need">
                  What do you need help with? (optional)
                </label>
                <select
                  id="contact-need"
                  name="need"
                  defaultValue=""
                  style={inputStyle}
                  onFocus={(e) => {
                    e.target.style.borderColor = 'var(--lf-accent)';
                    e.target.style.boxShadow = '0 0 0 3px rgba(var(--lf-accent-rgb), 0.15)';
                  }}
                  onBlur={(e) => {
                    e.target.style.borderColor = 'var(--lf-line)';
                    e.target.style.boxShadow = 'none';
                  }}
                >
                  <option value="">
                    What do you need help with?
                  </option>
                  <option>I need a new website</option>
                  <option>I want to fix or refresh my current website</option>
                  <option>I want to automate something (booking, inquiries, etc.)</option>
                  <option>I'm not sure — just want a free review</option>
                  <option>Something else</option>
                </select>
                <label style={labelStyle} htmlFor="contact-message">
                  Message (optional)
                </label>
                <textarea
                  id="contact-message"
                  name="message"
                  placeholder="Tell me what you need help with"
                  maxLength={2000}
                  rows={4}
                  style={{
                    ...inputStyle,
                    resize: 'vertical',
                  }}
                  onFocus={(e) => {
                    e.target.style.borderColor = 'var(--lf-accent)';
                    e.target.style.boxShadow = '0 0 0 3px rgba(var(--lf-accent-rgb), 0.15)';
                  }}
                  onBlur={(e) => {
                    e.target.style.borderColor = 'var(--lf-line)';
                    e.target.style.boxShadow = 'none';
                  }}
                />
                {errorMessage && (
                  <p className="mb-3 text-sm text-red-600" role="alert">
                    {errorMessage}
                  </p>
                )}
                <button
                  type="submit"
                  disabled={status === 'submitting'}
                  className="w-full font-medium text-white transition-all duration-200 hover:-translate-y-px"
                  style={{
                    fontFamily: "'Inter', system-ui, -apple-system, 'Segoe UI', Arial, sans-serif",
                    background: 'var(--lf-ink-btn)',
                    opacity: status === 'submitting' ? 0.75 : 1,
                    cursor: status === 'submitting' ? 'not-allowed' : 'pointer',
                    padding: '14px',
                    borderRadius: '8px',
                    fontSize: '1rem',
                    fontWeight: 500,
                  }}
                  onMouseEnter={(e) => {
                    (e.target as HTMLElement).style.background = 'var(--lf-ink-btn-hover)';
                  }}
                  onMouseLeave={(e) => {
                    (e.target as HTMLElement).style.background = 'var(--lf-ink-btn)';
                  }}
                >
                  {status === 'submitting' ? 'Sending...' : 'Send Message'}
                </button>
              </form>
            )}
          </div>
        </div>

        {/* Bottom bar */}
        <footer
          className="mt-16 border-t pt-8"
          style={{ borderColor: 'var(--lf-line)' }}
        >
          <nav
            aria-label="Footer"
            className="flex flex-wrap items-center justify-center gap-x-6 gap-y-3"
          >
            {[
              // Same routes and order as the header nav (Navbar.tsx).
              { label: 'Home', to: '/' },
              { label: 'Work', to: '/work' },
              { label: 'Fresno Web Design', to: '/fresno-web-design' },
              { label: 'Workflow Automation', to: '/workflow-automation' },
              { label: 'AI Chatbot', to: '/ai-chatbot' },
              { label: 'Website Fixes', to: '/website-fixes' },
              { label: 'App Development', to: '/app-development' },
              { label: 'About', to: '/about' },
            ].map((link) => (
              <Link
                key={link.to}
                to={link.to}
                className="transition-colors hover:text-lf-accent"
                style={{
                  fontFamily: "'Inter', system-ui, -apple-system, 'Segoe UI', Arial, sans-serif",
                  fontSize: '0.875rem',
                  color: 'var(--lf-ink)',
                  fontWeight: 500,
                }}
              >
                {link.label}
              </Link>
            ))}
          </nav>
          {/* NAP block. Name and phone must match the Google Business Profile
              character-for-character ("LocalFix Web Design" / "(559) 389-8850",
              set in seo-pass-2) — do not reformat them. */}
          <div
            className="mt-6 flex flex-wrap items-center justify-center gap-x-3 gap-y-2 text-center"
            style={{
              fontFamily: "'Inter', system-ui, -apple-system, 'Segoe UI', Arial, sans-serif",
              fontSize: '0.875rem',
              color: 'var(--lf-ink)',
            }}
          >
            <span style={{ fontWeight: 600 }}>LocalFix Web Design</span>
            <span aria-hidden="true">·</span>
            <a href="tel:+15593898850" className="transition-colors hover:text-lf-accent">
              (559) 389-8850
            </a>
            <span aria-hidden="true">·</span>
            <a
              href="https://maps.google.com/?cid=17860024772841425269"
              target="_blank"
              rel="noopener noreferrer"
              className="transition-colors hover:text-lf-accent"
            >
              Find me on Google
            </a>
          </div>
          <p
            className="mt-2 text-center"
            style={{
              fontFamily: "'Inter', system-ui, -apple-system, 'Segoe UI', Arial, sans-serif",
              fontSize: '0.8125rem',
              color: 'var(--lf-muted)',
            }}
          >
            Serving Fresno, Clovis, Madera, Sanger, Selma, Visalia, Kerman &amp; Hanford, CA — the
            Central Valley.
          </p>
          <p
            className="mt-4 text-center"
            style={{
              fontFamily: "'Inter', system-ui, -apple-system, 'Segoe UI', Arial, sans-serif",
              fontSize: '0.8125rem',
              color: 'var(--lf-muted)',
            }}
          >
            &copy; 2026 LocalFix Web Design. Built in Fresno, California. Serving the Central Valley &amp; small businesses across California.
          </p>
        </footer>
      </div>
    </section>
    <StickyContactBar />
    </>
  );
}
