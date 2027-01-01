
import {useState} from 'react';
import {Check, Copy, Mail} from 'lucide-react';
import {useSEO} from '../hooks/useSEO';

const supportEmail = 'aliakbarofficial91@gmail.com';

export function ContactPage() {
  useSEO({
    title: 'Contact Us | QRNOVA',
    description:
      'Get in touch with QRNOVA for feedback, bug reports, accessibility notes, or general questions about our browser-based QR tools.',
    path: '/contact',
  });

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [topic, setTopic] = useState('General Feedback');
  const [message, setMessage] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [copied, setCopied] = useState(false);

  const emailBody = `Name: ${name}
Customer Email: ${email}
Topic: ${topic}

Message:
${message}`;

  const formattedDraft = `To: ${supportEmail}
Subject: [${topic}] Message from ${name}

${emailBody}`;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!name.trim()) {
      setError('Please enter your name.');
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }

    if (message.trim().length < 10) {
      setError('Please enter a message of at least 10 characters.');
      return;
    }

    setSubmitted(true);
  };

  const handleCopyDraft = async () => {
    try {
      await navigator.clipboard.writeText(formattedDraft);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setError('Unable to copy. Please copy the draft manually.');
    }
  };

  return (
    <div className="animate-panel mx-auto max-w-4xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
      <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl dark:text-white">
        Contact Us
      </h1>

      <p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate-600 sm:text-base dark:text-slate-400">
        Have feedback, spotted a bug, or want to suggest a QR workflow?
        Send us a message using the form below. QRNOVA opens your email
        client so you can review and send your message.
      </p>

      <div className="mt-10 grid grid-cols-1 gap-8 md:grid-cols-12">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 md:col-span-8 dark:border-slate-800 dark:bg-slate-900">
          {!submitted ? (
            <form onSubmit={handleSubmit} className="space-y-4" noValidate>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="c-name" className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Your Name
                  </label>
                  <input
                    id="c-name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Your name"
                    className="w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                  />
                </div>

                <div>
                  <label htmlFor="c-email" className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Email Address
                  </label>
                  <input
                    id="c-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="c-topic" className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Topic
                </label>
                <select
                  id="c-topic"
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                >
                  <option>General Feedback</option>
                  <option>Bug Report</option>
                  <option>Feature Request</option>
                  <option>Privacy Question</option>
                  <option>Partnership Inquiry</option>
                  <option>Business QR Services</option>
                </select>
              </div>

              <div>
                <label htmlFor="c-msg" className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Message
                </label>
                <textarea
                  id="c-msg"
                  rows={5}
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Write your message here..."
                  className="w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                />
              </div>

              {error && (
                <p role="alert" className="text-xs font-medium text-rose-600 dark:text-rose-400">
                  {error}
                </p>
              )}

              <button
                type="submit"
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600 px-5 py-2.5 text-sm font-semibold text-white hover:opacity-95"
              >
                Prepare Message
              </button>
            </form>
          ) : (
            <div className="space-y-4">
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                Your message draft is ready
              </h2>

              <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                Review your message and send it using your email app.
              </p>

              <pre className="whitespace-pre-wrap rounded-xl bg-slate-50 p-4 font-mono text-xs text-slate-800 dark:bg-slate-950 dark:text-slate-200">
                {formattedDraft}
              </pre>

              <div className="flex flex-wrap gap-2">
                <a
                  href={`mailto:${supportEmail}?subject=${encodeURIComponent(`[${topic}] Message from ${name}`)}&body=${encodeURIComponent(emailBody)}`}
                  className="inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600 px-4 py-2 text-xs font-semibold text-white"
                >
                  <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                  Open Email Client
                </a>

                <button
                  type="button"
                  onClick={handleCopyDraft}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 dark:border-slate-700 dark:text-slate-200"
                >
                  {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                  {copied ? 'Copied' : 'Copy Draft'}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setSubmitted(false);
                    setError(null);
                  }}
                  className="rounded-lg border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 dark:border-slate-700 dark:text-slate-200"
                >
                  Edit Message
                </button>
              </div>
            </div>
          )}
        </div>

        <aside className="space-y-4 md:col-span-4">
          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5 dark:border-slate-800 dark:bg-slate-900">
            <h2 className="text-sm font-bold text-slate-900 dark:text-white">
              Direct Email
            </h2>

            <a
              href={`mailto:${supportEmail}`}
              className="mt-1.5 inline-block break-all font-mono text-xs text-indigo-600 dark:text-indigo-400"
            >
              {supportEmail}
            
<a
  href={`https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(supportEmail)}&su=${encodeURIComponent(`[${topic}] Message from ${name}`)}&body=${encodeURIComponent(emailBody)}`}
  target="_blank"
  rel="noopener noreferrer"
  className="inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600 px-4 py-2 text-xs font-semibold text-white"
>
  <Mail className="h-3.5 w-3.5" aria-hidden="true" />
  Open Gmail
</a>


            <p className="mt-3 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
              Contact QRNOVA for support, feedback, business inquiries, and QR services.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
