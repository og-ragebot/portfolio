import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from 'react'
import { ArrowUpRight, Check, Copy, Send } from 'lucide-react'

import { profile } from '@/content/profile'
import { socials } from '@/content/socials'
import { useReducedMotion, useRichScene } from '@/hooks/useTheme'
import { ScrollTrigger, useGSAP } from '@/lib/gsap'
import { sceneState } from '@/lib/sceneState'
import {
  sendContactMessage,
  validateContact,
  type ContactErrors,
  type ContactInput,
} from '@/lib/contact'
import { WorkstationCanvas } from '@/three/SceneCanvas'
import { GithubMark, LinkedinMark } from '../ui/BrandIcons'
import { SectionHeading } from '../ui/SectionHeading'

const EMPTY: ContactInput = { name: '', email: '', subject: '', message: '' }

const fieldClass =
  'w-full rounded-xl border bg-editor/50 px-4 py-3 text-[14px] text-fg transition-colors duration-300 outline-none placeholder:text-muted/45 focus:border-cyan/60'

const socialIcons = { github: GithubMark, linkedin: LinkedinMark, repo: GithubMark }

type Status = { kind: 'idle' } | { kind: 'sending' } | { kind: 'sent' } | { kind: 'demo' | 'error'; message: string }

export function Contact() {
  const holder = useRef<HTMLDivElement>(null)
  const [values, setValues] = useState<ContactInput>(EMPTY)
  const [errors, setErrors] = useState<ContactErrors>({})
  const [status, setStatus] = useState<Status>({ kind: 'idle' })
  const [copied, setCopied] = useState(false)
  const [mounted, setMounted] = useState(false)
  const reduced = useReducedMotion()
  const rich = useRichScene()

  useEffect(() => {
    const element = holder.current
    if (!element) return
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setMounted(true)
          observer.disconnect()
        }
      },
      { rootMargin: '400px 0px' },
    )
    observer.observe(element)
    return () => observer.disconnect()
  }, [])

  useGSAP(
    () => {
      if (reduced || !holder.current) return
      const trigger = ScrollTrigger.create({
        trigger: holder.current,
        start: 'top bottom',
        end: 'bottom top',
        onUpdate: (self) => {
          sceneState.contactProgress = self.progress
        },
      })
      return () => trigger.kill()
    },
    { scope: holder, dependencies: [reduced] },
  )

  const update = (key: keyof ContactInput) => (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setValues((current) => ({ ...current, [key]: event.target.value }))
    if (errors[key]) setErrors((current) => ({ ...current, [key]: undefined }))
  }

  const summary = `Name: ${values.name}\nEmail: ${values.email}\nSubject: ${values.subject}\n\n${values.message}`

  const copyMessage = async () => {
    try {
      await navigator.clipboard.writeText(summary)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2200)
    } catch {
      setCopied(false)
    }
  }

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const found = validateContact(values)
    setErrors(found)
    if (Object.keys(found).length > 0) {
      setStatus({ kind: 'idle' })
      return
    }

    setStatus({ kind: 'sending' })
    const result = await sendContactMessage(values)

    if (result.status === 'sent') setStatus({ kind: 'sent' })
    else if (result.status === 'demo') setStatus({ kind: 'demo', message: result.reason })
    else setStatus({ kind: 'error', message: result.reason })
  }

  return (
    <section id="contact" className="relative py-24 sm:py-32">
      <div className="wrap">
        <SectionHeading
          index="07"
          eyebrow="Contact"
          title={
            <>
              Let&apos;s Build <span className="text-cyan">Something</span>.
            </>
          }
          lede="Back at the desk. Send a message, or find me on GitHub and LinkedIn."
        />

        <div className="mt-14 grid gap-4 lg:grid-cols-[1.02fr_1fr]">
          <div
            ref={holder}
            data-reveal
            className="grain relative min-h-[330px] overflow-hidden rounded-2xl border border-line/70 bg-[#070b10] lg:min-h-[600px]"
          >
            {mounted && (
              <WorkstationCanvas
                mode="contact"
                quality={rich ? 'full' : 'lite'}
                className="absolute inset-0 size-full"
              />
            )}
            <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_top,rgba(7,11,16,0.92),transparent_45%)]" />
            <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 p-6">
              <div>
                <p className="font-mono text-[9.5px] tracking-[0.2em] text-cyan uppercase">
                  Signal open
                </p>
                <p className="mt-1.5 text-[13px] text-white/70">
                  Still at the desk — say hello.
                </p>
              </div>
              <span className="flex items-center gap-2 font-mono text-[9.5px] tracking-[0.16em] text-white/40 uppercase">
                <span className="size-1.5 animate-pulse rounded-full bg-mint" />
                live
              </span>
            </div>
          </div>

          <div data-reveal className="panel grain relative rounded-2xl p-6 sm:p-8">
            <form onSubmit={submit} noValidate className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="name" className="mb-1.5 block font-mono text-[10px] tracking-[0.16em] text-muted uppercase">
                    Name
                  </label>
                  <input
                    id="name"
                    name="name"
                    value={values.name}
                    onChange={update('name')}
                    autoComplete="name"
                    placeholder="Your name"
                    aria-invalid={Boolean(errors.name)}
                    aria-describedby={errors.name ? 'name-error' : undefined}
                    className={`${fieldClass} ${errors.name ? 'border-[#e07a86]/70' : 'border-line/80'}`}
                  />
                  {errors.name && (
                    <p id="name-error" className="mt-1.5 text-[11px] text-[#e07a86]">
                      {errors.name}
                    </p>
                  )}
                </div>

                <div>
                  <label htmlFor="email" className="mb-1.5 block font-mono text-[10px] tracking-[0.16em] text-muted uppercase">
                    Email
                  </label>
                  <input
                    id="email"
                    name="email"
                    type="email"
                    value={values.email}
                    onChange={update('email')}
                    autoComplete="email"
                    placeholder="you@domain.com"
                    aria-invalid={Boolean(errors.email)}
                    aria-describedby={errors.email ? 'email-error' : undefined}
                    className={`${fieldClass} ${errors.email ? 'border-[#e07a86]/70' : 'border-line/80'}`}
                  />
                  {errors.email && (
                    <p id="email-error" className="mt-1.5 text-[11px] text-[#e07a86]">
                      {errors.email}
                    </p>
                  )}
                </div>
              </div>

              <div>
                <label htmlFor="subject" className="mb-1.5 block font-mono text-[10px] tracking-[0.16em] text-muted uppercase">
                  Subject
                </label>
                <input
                  id="subject"
                  name="subject"
                  value={values.subject}
                  onChange={update('subject')}
                  placeholder="What is this about?"
                  aria-invalid={Boolean(errors.subject)}
                  aria-describedby={errors.subject ? 'subject-error' : undefined}
                  className={`${fieldClass} ${errors.subject ? 'border-[#e07a86]/70' : 'border-line/80'}`}
                />
                {errors.subject && (
                  <p id="subject-error" className="mt-1.5 text-[11px] text-[#e07a86]">
                    {errors.subject}
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="message" className="mb-1.5 block font-mono text-[10px] tracking-[0.16em] text-muted uppercase">
                  Message
                </label>
                <textarea
                  id="message"
                  name="message"
                  value={values.message}
                  onChange={update('message')}
                  rows={5}
                  placeholder="Tell me what you are working on…"
                  aria-invalid={Boolean(errors.message)}
                  aria-describedby={errors.message ? 'message-error' : undefined}
                  className={`${fieldClass} resize-none ${errors.message ? 'border-[#e07a86]/70' : 'border-line/80'}`}
                />
                {errors.message && (
                  <p id="message-error" className="mt-1.5 text-[11px] text-[#e07a86]">
                    {errors.message}
                  </p>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="submit"
                  disabled={status.kind === 'sending'}
                  className="inline-flex items-center gap-2 rounded-full bg-fg px-5 py-2.5 text-[12.5px] font-medium text-bg transition-colors duration-300 hover:bg-cyan hover:text-[#061015] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {status.kind === 'sending' ? 'Sending…' : 'Send message'}
                  <Send size={13} aria-hidden />
                </button>
                <p className="font-mono text-[10px] text-muted/70">
                  Validated with Zod · no message is ever faked
                </p>
              </div>

              <div aria-live="polite">
                {status.kind === 'sent' && (
                  <p className="mt-2 flex items-center gap-2 rounded-lg border border-mint/30 bg-mint/5 px-3 py-2.5 text-[12px] text-mint">
                    <Check size={13} aria-hidden />
                    Message delivered. Thank you — I will get back to you.
                  </p>
                )}

                {(status.kind === 'demo' || status.kind === 'error') && (
                  <div className="mt-2 rounded-lg border border-amber/30 bg-amber/5 px-3.5 py-3">
                    <p className="text-[12px] leading-relaxed text-amber">{status.message}</p>
                    <div className="mt-3 flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={copyMessage}
                        className="inline-flex items-center gap-1.5 rounded-full border border-line px-3 py-1.5 font-mono text-[10px] text-fg transition-colors hover:border-cyan/60 hover:text-cyan"
                      >
                        {copied ? <Check size={11} aria-hidden /> : <Copy size={11} aria-hidden />}
                        {copied ? 'Copied' : 'Copy message'}
                      </button>
                      <a
                        href={socials[1].href}
                        target="_blank"
                        rel="noreferrer noopener"
                        className="inline-flex items-center gap-1.5 rounded-full border border-line px-3 py-1.5 font-mono text-[10px] text-fg transition-colors hover:border-cyan/60 hover:text-cyan"
                      >
                        <LinkedinMark size={11} aria-hidden />
                        Send on LinkedIn
                      </a>
                    </div>
                    {profile.email && (
                      <a
                        href={`mailto:${profile.email}?subject=${encodeURIComponent(values.subject)}&body=${encodeURIComponent(summary)}`}
                        className="mt-2 inline-block font-mono text-[10px] text-cyan underline underline-offset-2"
                      >
                        Or open it in your mail app
                      </a>
                    )}
                  </div>
                )}
              </div>
            </form>

            <div className="mt-7 border-t border-line/70 pt-5">
              <p className="font-mono text-[9.5px] tracking-[0.18em] text-muted uppercase">
                Elsewhere
              </p>
              <ul className="mt-3 space-y-1">
                {socials.map((social) => {
                  const Icon = socialIcons[social.icon]
                  return (
                    <li key={social.label}>
                      <a
                        href={social.href}
                        target="_blank"
                        rel="noreferrer noopener"
                        className="group flex items-center justify-between rounded-lg px-2 py-2 transition-colors hover:bg-editor/60"
                      >
                        <span className="flex items-center gap-2.5 text-[13px] text-fg">
                          <Icon size={14} strokeWidth={1.6} className="text-muted" aria-hidden />
                          {social.label}
                        </span>
                        <span className="flex items-center gap-2 font-mono text-[10px] text-muted">
                          {social.handle}
                          <ArrowUpRight
                            size={12}
                            aria-hidden
                            className="transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                          />
                        </span>
                      </a>
                    </li>
                  )
                })}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
