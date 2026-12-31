import { useState, type FormEvent } from 'react'
import { profile } from '../content'

type Status = 'idle' | 'sending' | 'sent' | 'failed'

export function Contact() {
  const [status, setStatus] = useState<Status>('idle')

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = e.currentTarget
    setStatus('sending')
    try {
      const { default: emailjs } = await import('@emailjs/browser')
      await emailjs.sendForm(
        import.meta.env.VITE_APP_EMAILJS_SERVICE_ID,
        import.meta.env.VITE_APP_EMAILJS_TEMPLATE_ID,
        form,
        import.meta.env.VITE_APP_EMAILJS_PUBLIC_KEY,
      )
      form.reset()
      setStatus('sent')
    } catch (error) {
      console.error('EmailJS error', error)
      setStatus('failed')
    }
  }

  return (
    <section id="contact" className="field contact">
      <div className="stage" data-stage="hello" />
      <div className="contact-copy">
        <h2>Tell me what you’re building</h2>
        <p className="lead">
          Write to <a href={`mailto:${profile.email}`}>{profile.email}</a> or use the form.
        </p>
        <ul className="social">
          {profile.links.map(({ label, href }) => (
            <li key={href}>
              <a href={href} rel="me">
                {label}
              </a>
            </li>
          ))}
        </ul>
      </div>
      <form onSubmit={submit}>
        <label htmlFor="name">Name</label>
        <input id="name" name="name" autoComplete="name" required />
        <label htmlFor="email">Email</label>
        <input id="email" name="email" type="email" autoComplete="email" required />
        <label htmlFor="message">Message</label>
        <textarea id="message" name="message" rows={4} required />
        <button className="button" type="submit" disabled={status === 'sending'}>
          {status === 'sending' ? 'Sending' : 'Send message'}
        </button>
        <p role="status">
          {status === 'sent' && 'Sent. I’ll reply by email.'}
          {status === 'failed' && (
            <>
              That didn’t send. Please email me at <a href={`mailto:${profile.email}`}>{profile.email}</a>.
            </>
          )}
        </p>
      </form>
      <footer>
        © {new Date().getFullYear()} {profile.name}
      </footer>
    </section>
  )
}
