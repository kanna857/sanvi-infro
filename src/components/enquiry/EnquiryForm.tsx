import { AlertCircle, CheckCircle2, Loader2, MessageCircle, Send } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { BRAND_INFO, buildWhatsAppUrl } from '../../data/brand'
import { submitEnquiry } from '../../lib/supabase'

interface EnquiryFormProps {
  propertyId?: string
  propertyName?: string
  defaultInterest?: string
  dark?: boolean
}

interface FormErrors {
  name?: string
  phone?: string
  email?: string
  message?: string
}

const INTEREST_OPTIONS = [
  'Residential Plots',
  'Commercial Properties',
  'Open Plots',
  'Residential Projects',
  'Land & Joint Development',
  'General Consultation',
] as const

export function EnquiryForm({
  propertyId,
  propertyName,
  defaultInterest = 'Residential Plots',
  dark = false,
}: EnquiryFormProps) {
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [email, setEmail] = useState('')
  const [interestType, setInterestType] = useState(
    propertyName ? `Property: ${propertyName}` : defaultInterest,
  )
  const [message, setMessage] = useState(
    propertyName
      ? `I would like verified availability, layout details, and pricing for ${propertyName}.`
      : '',
  )
  const [errors, setErrors] = useState<FormErrors>({})
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState<string | null>(null)
  const [submittedNote, setSubmittedNote] = useState<string | null>(null)

  function validate(): FormErrors {
    const nextErrors: FormErrors = {}
    if (name.trim().length < 2) {
      nextErrors.name = 'Please enter your full name (at least 2 characters).'
    }

    const digitsOnly = phone.replace(/\D/g, '')
    if (digitsOnly.length < 10 || digitsOnly.length > 13) {
      nextErrors.phone =
        'Please enter a valid 10-digit mobile number (e.g., 9440225321).'
    }

    if (email.trim().length > 0) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
      if (!emailRegex.test(email.trim())) {
        nextErrors.email = 'Please enter a valid email address.'
      }
    }

    if (message.trim().length < 8) {
      nextErrors.message =
        'Please include a brief note about your plot or property requirement.'
    }

    return nextErrors
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setSubmitError(null)

    const validationErrors = validate()
    setErrors(validationErrors)
    if (Object.keys(validationErrors).length > 0) {
      return
    }

    setSubmitting(true)
    try {
      const result = await submitEnquiry({
        name,
        phone,
        email: email || undefined,
        propertyId,
        propertyName,
        interestType,
        message,
      })

      if (!result.ok) {
        setSubmitError(
          `Unable to submit right now. Please call ${BRAND_INFO.phoneDisplay} directly.`,
        )
      } else {
        setSubmittedNote(result.message)
      }
    } catch {
      setSubmitError(
        `Something went wrong while sending your enquiry. Please call ${BRAND_INFO.phoneDisplay}.`,
      )
    } finally {
      setSubmitting(false)
    }
  }

  const labelClass = `block text-xs font-semibold uppercase tracking-[0.18em] ${
    dark ? 'text-[#DFC7A4]' : 'text-[#151515]'
  }`

  const inputBaseClass = `mt-2 w-full rounded-sm border px-4 py-3 text-sm transition focus:outline-none ${
    dark
      ? 'border-white/15 bg-[#0B0B0C] text-[#F8F5EF] placeholder:text-[#A59E94]/60 focus:border-[#C8A97E]'
      : 'border-[#0B0B0C]/15 bg-[#F8F5EF] text-[#0B0B0C] placeholder:text-[#5C5852]/60 focus:border-[#9B7B52] focus:bg-white'
  }`

  const whatsAppPrefill = buildWhatsAppUrl(
    `Hello SANVI INFRA PROJECTS, my name is ${name || 'a prospective buyer'}. Phone: ${phone || 'N/A'}. Interest: ${interestType}. ${message}`,
  )

  if (submittedNote) {
    return (
      <div
        className={`rounded-sm border p-7 ${
          dark
            ? 'border-[#C8A97E]/40 bg-[#141416] text-[#F8F5EF]'
            : 'border-[#C8A97E]/50 bg-[#F8F5EF] text-[#0B0B0C]'
        }`}
      >
        <div className="flex items-start gap-3">
          <CheckCircle2 className="mt-0.5 h-6 w-6 shrink-0 text-[#C8A97E]" />
          <div>
            <h3 className="font-serif text-2xl font-semibold">
              Enquiry Received
            </h3>
            <p
              className={`mt-2 text-sm leading-relaxed ${
                dark ? 'text-[#A59E94]' : 'text-[#5C5852]'
              }`}
            >
              {submittedNote}
            </p>
            <div className="mt-5 flex flex-wrap gap-3">
              <a
                href={whatsAppPrefill}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-sm bg-[#C8A97E] px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-[#0B0B0C] transition hover:bg-[#DFC7A4]"
              >
                <MessageCircle className="h-4 w-4" />
                Send via WhatsApp Now
              </a>
              <button
                type="button"
                onClick={() => {
                  setSubmittedNote(null)
                  setName('')
                  setPhone('')
                  setEmail('')
                  setMessage('')
                }}
                className={`rounded-sm border px-4 py-2.5 text-xs font-semibold uppercase tracking-wider transition ${
                  dark
                    ? 'border-white/20 text-[#F8F5EF] hover:border-[#C8A97E]'
                    : 'border-[#0B0B0C]/20 text-[#0B0B0C] hover:border-[#0B0B0C]'
                }`}
              >
                Submit Another
              </button>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5">
      {submitError && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-sm border border-red-500/40 bg-red-500/10 p-3.5 text-xs text-red-700 dark:text-red-300"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{submitError}</span>
        </div>
      )}

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="enquiry-name" className={labelClass}>
            Full Name *
          </label>
          <input
            id="enquiry-name"
            type="text"
            value={name}
            onChange={(e) => {
              setName(e.target.value)
              if (errors.name) setErrors((prev) => ({ ...prev, name: undefined }))
            }}
            placeholder="Your full name"
            className={inputBaseClass}
            required
          />
          {errors.name && (
            <p className="mt-1.5 text-xs text-red-600">{errors.name}</p>
          )}
        </div>

        <div>
          <label htmlFor="enquiry-phone" className={labelClass}>
            Phone / WhatsApp *
          </label>
          <input
            id="enquiry-phone"
            type="tel"
            value={phone}
            onChange={(e) => {
              setPhone(e.target.value)
              if (errors.phone) {
                setErrors((prev) => ({ ...prev, phone: undefined }))
              }
            }}
            placeholder="10-digit mobile number"
            className={inputBaseClass}
            required
          />
          {errors.phone && (
            <p className="mt-1.5 text-xs text-red-600">{errors.phone}</p>
          )}
        </div>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="enquiry-email" className={labelClass}>
            Email Address (Optional)
          </label>
          <input
            id="enquiry-email"
            type="email"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value)
              if (errors.email) {
                setErrors((prev) => ({ ...prev, email: undefined }))
              }
            }}
            placeholder="name@example.com"
            className={inputBaseClass}
          />
          {errors.email && (
            <p className="mt-1.5 text-xs text-red-600">{errors.email}</p>
          )}
        </div>

        <div>
          <label htmlFor="enquiry-interest" className={labelClass}>
            Property Interest
          </label>
          {propertyName ? (
            <input
              id="enquiry-interest"
              type="text"
              value={interestType}
              onChange={(e) => setInterestType(e.target.value)}
              className={inputBaseClass}
            />
          ) : (
            <select
              id="enquiry-interest"
              value={interestType}
              onChange={(e) => setInterestType(e.target.value)}
              className={inputBaseClass}
            >
              {INTEREST_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          )}
        </div>
      </div>

      <div>
        <label htmlFor="enquiry-message" className={labelClass}>
          Requirement Details *
        </label>
        <textarea
          id="enquiry-message"
          rows={4}
          value={message}
          onChange={(e) => {
            setMessage(e.target.value)
            if (errors.message) {
              setErrors((prev) => ({ ...prev, message: undefined }))
            }
          }}
          placeholder="Tell us about your preferred location in Hyderabad, plot size, or commercial requirement..."
          className={inputBaseClass}
          required
        />
        {errors.message && (
          <p className="mt-1.5 text-xs text-red-600">{errors.message}</p>
        )}
      </div>

      <div className="flex flex-col gap-3 pt-1 sm:flex-row">
        <button
          type="submit"
          disabled={submitting}
          className="inline-flex flex-1 items-center justify-center gap-2 rounded-sm bg-[#C8A97E] px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.2em] text-[#0B0B0C] transition hover:bg-[#DFC7A4] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {submitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>Submitting...</span>
            </>
          ) : (
            <>
              <Send className="h-3.5 w-3.5" />
              <span>Request Consultation</span>
            </>
          )}
        </button>

        <a
          href={whatsAppPrefill}
          target="_blank"
          rel="noopener noreferrer"
          className={`inline-flex items-center justify-center gap-2 rounded-sm border px-5 py-3.5 text-xs font-semibold uppercase tracking-[0.18em] transition ${
            dark
              ? 'border-[#C8A97E]/45 text-[#DFC7A4] hover:bg-[#C8A97E]/15'
              : 'border-[#0B0B0C]/20 text-[#0B0B0C] hover:border-[#C8A97E] hover:bg-[#F1ECE2]'
          }`}
        >
          <MessageCircle className="h-4 w-4 text-[#9B7B52]" />
          <span>WhatsApp</span>
        </a>
      </div>
    </form>
  )
}
