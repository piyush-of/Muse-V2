'use client';

import React, { useState } from 'react';
import { Send, CheckCircle2, AlertTriangle, Lightbulb, Bug, MessageCircle } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { submitFeedback, type FeedbackInput } from '@/actions/feedback';

const TYPES: { value: FeedbackInput['type']; label: string; icon: React.ElementType }[] = [
  { value: 'suggestion', label: 'Suggestion', icon: Lightbulb },
  { value: 'bug', label: 'Bug Report', icon: Bug },
  { value: 'general', label: 'General', icon: MessageCircle },
];

export default function FeedbackForm() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [type, setType] = useState<FeedbackInput['type']>('suggestion');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successRef, setSuccessRef] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessRef(null);
    setSubmitting(true);

    try {
      const res = await submitFeedback({ name, email, type, subject, message });
      if (!res.success) {
        setError(res.error || 'Could not send feedback.');
        return;
      }
      setSuccessRef(res.referenceId || 'SENT');
      setSubject('');
      setMessage('');
    } catch {
      setError('Network error while sending feedback. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
      {successRef && (
        <div
          role="status"
          className="doodle-box-sm bg-teal/15 border-teal px-4 py-3 flex items-start gap-2.5 text-sm font-bold text-ink"
        >
          <CheckCircle2 size={18} className="text-teal shrink-0 mt-0.5" />
          <div>
            <p>Thanks for your feedback! Reference: {successRef}</p>
            <p className="text-xs font-semibold text-ink/75 mt-0.5">
              We received your message and will review it soon.
            </p>
          </div>
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="doodle-box-sm bg-raspberry/10 px-4 py-3 flex items-center gap-2 text-xs font-bold text-raspberry"
        >
          <AlertTriangle size={16} className="shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <div>
        <label className="block font-display text-xs font-bold text-plum mb-1.5">
          Feedback Type
        </label>
        <div className="grid grid-cols-3 gap-2">
          {TYPES.map(({ value, label, icon: Icon }) => {
            const active = type === value;
            return (
              <button
                key={value}
                type="button"
                onClick={() => setType(value)}
                className={`px-3 py-2 rounded-xl border-2 border-ink font-display text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
                  active ? 'bg-marigold text-ink shadow-[2px_2px_0_#1D1438]' : 'bg-paper text-ink/75 hover:bg-marigold/20'
                }`}
              >
                <Icon size={14} />
                <span>{label}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid sm:grid-cols-2 gap-3">
        <div>
          <label htmlFor="fb-name" className="block font-display text-xs font-bold text-ink mb-1">
            Your Name
          </label>
          <input
            id="fb-name"
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Alex Rivera"
            className="doodle-input w-full px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label htmlFor="fb-email" className="block font-display text-xs font-bold text-ink mb-1">
            Email Address
          </label>
          <input
            id="fb-email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="alex@example.com"
            className="doodle-input w-full px-3 py-2 text-sm"
          />
        </div>
      </div>

      <div>
        <label htmlFor="fb-subject" className="block font-display text-xs font-bold text-ink mb-1">
          Subject
        </label>
        <input
          id="fb-subject"
          type="text"
          required
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          placeholder="e.g. Idea for seasonal rail filters"
          className="doodle-input w-full px-3 py-2 text-sm"
        />
      </div>

      <div>
        <label htmlFor="fb-message" className="block font-display text-xs font-bold text-ink mb-1">
          Message
        </label>
        <textarea
          id="fb-message"
          required
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Share what worked well, what felt confusing, or steps to reproduce a bug..."
          className="doodle-input w-full h-32 p-3 text-sm"
        />
      </div>

      <Button type="submit" loading={submitting} className="w-full sm:w-auto">
        <Send size={15} className="mr-2" />
        Send Feedback
      </Button>
    </form>
  );
}
