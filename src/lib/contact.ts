import { z } from 'zod'

export const contactSchema = z.object({
  name: z.string().trim().min(2, 'Tell me your name.').max(80, 'That name is a little long.'),
  email: z.string().trim().min(1, 'An email address is needed to reply.').email('Enter a valid email address.'),
  subject: z.string().trim().min(3, 'Add a short subject.').max(120, 'Keep the subject under 120 characters.'),
  message: z
    .string()
    .trim()
    .min(20, 'A little more detail helps — 20 characters minimum.')
    .max(2000, 'Keep the message under 2000 characters.'),
})

export type ContactInput = z.infer<typeof contactSchema>
export type ContactErrors = Partial<Record<keyof ContactInput, string>>

export function validateContact(values: ContactInput): ContactErrors {
  const result = contactSchema.safeParse(values)
  if (result.success) return {}
  const errors: ContactErrors = {}
  for (const issue of result.error.issues) {
    const key = issue.path[0]
    if (typeof key === 'string' && !errors[key as keyof ContactInput]) {
      errors[key as keyof ContactInput] = issue.message
    }
  }
  return errors
}

export type SendResult =
  | { status: 'sent' }
  | { status: 'demo'; reason: string }
  | { status: 'error'; reason: string }

/**
 * Posts to the worker's /api/contact route. The starter route validates and
 * acknowledges but is not wired to a mailbox, so a `demo: true` response is
 * reported honestly as "not delivered" rather than pretending it sent.
 */
export async function sendContactMessage(values: ContactInput): Promise<SendResult> {
  try {
    const response = await fetch('/api/contact', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(values),
    })

    const data = (await response.json().catch(() => null)) as
      | { ok?: boolean; demo?: boolean; error?: string }
      | null

    if (!response.ok) {
      return { status: 'error', reason: data?.error ?? 'The message could not be sent right now.' }
    }
    if (data?.demo) {
      return {
        status: 'demo',
        reason: 'The form endpoint is live, but no inbox is connected to it yet — so nothing was delivered.',
      }
    }
    return { status: 'sent' }
  } catch {
    return { status: 'error', reason: 'The network request failed. Check your connection and try again.' }
  }
}
