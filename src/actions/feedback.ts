'use server';

import { z } from 'zod';

const FeedbackSchema = z.object({
  name: z.string().trim().min(2, 'Please enter your name (at least 2 characters).').max(80),
  email: z.string().trim().email('Please enter a valid email address.'),
  type: z.enum(['suggestion', 'bug', 'general']),
  subject: z.string().trim().min(3, 'Subject must be at least 3 characters.').max(120),
  message: z.string().trim().min(10, 'Message must be at least 10 characters.').max(2000),
});

export type FeedbackInput = z.infer<typeof FeedbackSchema>;

export async function submitFeedback(input: FeedbackInput) {
  const parsed = FeedbackSchema.safeParse(input);
  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0]?.message || 'Please check your form inputs.';
    return { success: false, error: firstIssue };
  }

  try {
    const referenceId = `FB-${Date.now().toString(36).toUpperCase()}`;
    console.info('[MUSE_FEEDBACK]', {
      referenceId,
      type: parsed.data.type,
      subject: parsed.data.subject,
      from: parsed.data.email,
      name: parsed.data.name,
      messageLength: parsed.data.message.length,
      submittedAt: new Date().toISOString(),
    });
    return { success: true, referenceId };
  } catch (error) {
    console.error('submitFeedback error:', error);
    return { success: false, error: 'Could not send feedback right now. Please try again.' };
  }
}
