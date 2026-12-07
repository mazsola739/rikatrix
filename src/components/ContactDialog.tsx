import { useEffect, useRef, useState, type FormEvent } from 'react'
import './contactDialog.css'

// Web3Forms (https://web3forms.com) sends the message to me by e-mail. The key is public: it can
// only send messages to my own inbox. The same form is on my other project pages.
const CONTACT_KEY = '8674bf2a-c248-426a-aed4-379fa983cb34'
const CONTACT_URL = 'https://api.web3forms.com/submit'

type Status = 'idle' | 'sending' | 'sent' | 'failed'

const STATUS_TEXT: Record<Status, string> = {
  idle: '',
  sending: '',
  sent: "Thank you! Your message is on its way, I'll write back soon.",
  failed: "Sorry, the message couldn't be sent. Please try again a bit later.",
}

/** The "Contact me" link of the footer and its window with a short message form, a glass card like the rest. */
export function ContactDialog() {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const [isOpen, setIsOpen] = useState(false)
  const [status, setStatus] = useState<Status>('idle')

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    if (isOpen && !dialog.open) dialog.showModal()
    if (!isOpen && dialog.open) dialog.close()
  }, [isOpen])

  const send = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const form = event.currentTarget
    const message = Object.fromEntries(new FormData(form))
    setStatus('sending')
    try {
      const response = await fetch(CONTACT_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          ...message,
          access_key: CONTACT_KEY,
          subject: `Rikatrix: a message from ${String(message.name)}`,
          from_name: 'Rikatrix contact form',
        }),
      })
      const data = (await response.json()) as { success?: boolean }
      if (!data.success) throw new Error('Not sent')
      form.reset()
      setStatus('sent')
    } catch {
      setStatus('failed')
    }
  }

  return (
    <>
      <button
        type="button"
        className="linkbtn"
        onClick={() => {
          setStatus('idle')
          setIsOpen(true)
        }}
      >
        Contact me
      </button>

      <dialog
        ref={dialogRef}
        className="contact"
        aria-labelledby="contact-title"
        onClose={() => setIsOpen(false)}
        // A click on the backdrop lands on the dialog itself, not on its content.
        onClick={(event) => event.target === event.currentTarget && setIsOpen(false)}
      >
        <div className="contact__top">
          <div>
            <h2 id="contact-title">Drop me a line</h2>
            <p className="contact__lead">A question, an idea or just a hello – my inbox isn't picky.</p>
          </div>
          <button type="button" className="contact__close" aria-label="Close" onClick={() => setIsOpen(false)}>
            ✕
          </button>
        </div>
        <form className="contact__form" onSubmit={send}>
          <label>
            Name
            <input name="name" required maxLength={100} autoComplete="name" />
          </label>
          <label>
            E-mail
            <input name="email" type="email" required maxLength={200} autoComplete="email" />
          </label>
          <label className="contact__grow">
            Message
            <textarea name="message" required maxLength={5000} rows={5} />
          </label>
          {/* People don't see it, spam bots tick it. */}
          <input type="checkbox" name="botcheck" tabIndex={-1} autoComplete="off" aria-hidden="true" hidden />
          <div className="contact__actions">
            <p role="status" className="contact__status">
              {STATUS_TEXT[status]}
            </p>
            <button type="submit" className="btn btn--primary" disabled={status === 'sending'}>
              {status === 'sending' ? 'Sending…' : 'Send message'}
            </button>
          </div>
          <p className="contact__note">
            Your message reaches me through Web3Forms. I only use your name and e-mail address to reply.
          </p>
        </form>
      </dialog>
    </>
  )
}
