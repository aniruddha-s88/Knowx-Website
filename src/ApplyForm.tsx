import { useEffect, useRef, useState, type FormEvent } from 'react'
import { createStudentLead, type WhatsAppStatus } from '../backend/student-leads'
const branches = ['CSE','ECE', 'EEE', 'EIE', 'Mechatronics', 'Other']
const durations = ['12 Weeks', '16 Weeks', 'Other']
const yearsOfStudy = ['1st year', '2nd year', '3rd year', '4th year', 'Recent graduate']
const interestedDomains = [
  ['IoT / Embedded', 'Electronics & IoT'],
  ['Full Stack', 'Full Stack Development'],
  ['AI', 'Agentic AI Engineering'],
]
type Field = 'name' | 'email' | 'phone' | 'college' | 'yearOfStudy' | 'branch' | 'interestedDomain' | 'duration'
type Errors = Partial<Record<Field, string>>

const box = 'mt-1.5 w-full rounded-xl bg-ink border border-line px-3.5 py-2.5 text-sm placeholder:text-slate-500 outline-none transition focus:border-amber-400 focus:ring-1 focus:ring-amber-400/40'
const WHATSAPP_ENABLED = import.meta.env.VITE_WHATSAPP_ENABLED === 'true'

export default function ApplyForm({ selectedDomain }: { selectedDomain: string }) {
  const [errors, setErrors] = useState<Errors>({})
  const [domain, setDomain] = useState(selectedDomain)
  const [busy, setBusy] = useState(false)
  const [done, setDone] = useState(false)
  const [fail, setFail] = useState('')
  const [emailStatus, setEmailStatus] = useState<'sent' | 'partial' | 'failed' | 'queued' | null>(null)
  const [whatsappStatus, setWhatsAppStatus] = useState<WhatsAppStatus | null>(null)
  const submissionId = useRef(crypto.randomUUID())
  const lastSubmission = useRef<Parameters<typeof createStudentLead>[0] | null>(null)

  useEffect(() => setDomain(selectedDomain), [selectedDomain])

  useEffect(() => {
    if (!done || (emailStatus !== 'sent' && emailStatus !== 'queued') || whatsappStatus === 'failed') return
    const timer = window.setTimeout(() => {
      setDone(false)
      setEmailStatus(null)
      setWhatsAppStatus(null)
      submissionId.current = crypto.randomUUID()
      lastSubmission.current = null
    }, 6000)
    return () => window.clearTimeout(timer)
  }, [done, emailStatus, whatsappStatus])

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const f = new FormData(e.currentTarget)
    const v = (k: string) => String(f.get(k) ?? '').trim()
    const digits = v('phone').replace(/\D/g, '').slice(-10)
    const E: Errors = {}
    if (v('name').length < 2) E.name = 'Please enter your full name (at least 2 characters).'
    if (!/^\S+@\S+\.\S+$/.test(v('email'))) E.email = 'Please enter a valid email address.'
    if (digits.length < 10) E.phone = 'Enter a valid Indian mobile number with 10 digits.'
    if (!v('college')) E.college = 'Please enter your college name.'
    if (!v('yearOfStudy')) E.yearOfStudy = 'Please select your year of study.'
    if (!v('branch')) E.branch = 'Please select your branch.'
    if (!v('interestedDomain')) E.interestedDomain = 'Please select an interested domain.'
    if (!v('duration')) E.duration = 'Please select a duration.'
    setErrors(E)
    if (Object.keys(E).length) return

    setBusy(true)
    setFail('')
    const body = {
      name: v('name'),
      email: v('email'),
      phone: '+91' + digits,
      college: v('college'),
      yearOfStudy: v('yearOfStudy'),
      branch: v('branch'),
      interestedDomain: v('interestedDomain'),
      duration: v('duration'),
      whatsappOptIn: WHATSAPP_ENABLED && f.get('whatsappOptIn') === 'on',
    }
    try {
      lastSubmission.current = body
      const result = await createStudentLead(body, submissionId.current)
      setEmailStatus(result.emailStatus)
      setWhatsAppStatus(result.whatsappStatus)
      setDone(true)
    } catch (error) {
      console.error('Application submission failed:', error instanceof Error ? error.message : error)
      setFail('We could not submit your application. Please try again, or contact our internship counsellor.')
    } finally {
      setBusy(false)
    }
  }

  async function retryEmails() {
    if (!lastSubmission.current || busy) return
    setBusy(true)
    setFail('')
    try {
      const result = await createStudentLead(lastSubmission.current, submissionId.current)
      setEmailStatus(result.emailStatus)
      setWhatsAppStatus(result.whatsappStatus)
    } catch (error) {
      setFail(error instanceof Error ? error.message : 'Could not retry the confirmation emails.')
    } finally {
      setBusy(false)
    }
  }

  if (done)
    return (
      <div className="rounded-3xl border border-line bg-card/80 p-8 text-center" role="status">
        <div className="text-4xl">✅</div>
        <h3 className="font-display text-xl font-bold mt-3">Application received</h3>
        {emailStatus === 'sent'
          ? <><p className="text-slate-400 text-sm mt-2">Your course-details welcome email has been sent.</p>
            {WHATSAPP_ENABLED&&whatsappStatus==='sent'&&<p className="text-slate-400 text-sm mt-2">Your WhatsApp welcome and selected-track details have also been sent.</p>}
            {WHATSAPP_ENABLED&&(whatsappStatus==='failed'||whatsappStatus==='pending')&&<><p className="text-slate-400 text-sm mt-2">{whatsappStatus==='failed'?'We could not send the WhatsApp details. Please contact our counsellor or retry delivery.':'WhatsApp delivery is still pending. Our counsellor will follow up.'}</p>{whatsappStatus==='failed'&&<button onClick={()=>void retryEmails()} disabled={busy} className="mt-4 rounded-xl bg-amber-400 px-4 py-2.5 text-sm font-semibold text-ink disabled:opacity-60">{busy?'Retrying…':'Retry WhatsApp delivery'}</button>}</>}
          </>
          : emailStatus === 'queued'
            ? <><p className="text-slate-400 text-sm mt-2">Your course-details email is queued and will be sent shortly.</p>
              {WHATSAPP_ENABLED&&whatsappStatus==='sent'&&<p className="text-slate-400 text-sm mt-2">Your WhatsApp welcome and selected-track details have also been sent.</p>}
              {WHATSAPP_ENABLED&&(whatsappStatus==='failed'||whatsappStatus==='pending')&&<><p className="text-slate-400 text-sm mt-2">{whatsappStatus==='failed'?'We could not send the WhatsApp details. Please retry delivery.':'WhatsApp delivery is still pending.'}</p>{whatsappStatus==='failed'&&<button onClick={() => void retryEmails()} disabled={busy} className="mt-4 rounded-xl bg-amber-400 px-4 py-2.5 text-sm font-semibold text-ink disabled:opacity-60">{busy ? 'Retrying…' : 'Retry WhatsApp delivery'}</button>}</>}
            </>
            : <><p className="text-slate-400 text-sm mt-2">Your application is saved, but we could not confirm delivery of the course-details email. You can retry now, or our internship counsellor will contact you.</p>
            {fail && <p className="mt-3 text-sm text-rose-400" role="alert">{fail}</p>}
            <div className="mt-5 flex flex-wrap justify-center gap-3">
              <button onClick={() => void retryEmails()} disabled={busy} className="rounded-xl bg-amber-400 px-4 py-2.5 text-sm font-semibold text-ink disabled:opacity-60">{busy ? 'Retrying…' : 'Retry delivery'}</button>
              <button onClick={() => { setDone(false); setFail(''); submissionId.current = crypto.randomUUID(); lastSubmission.current = null }} disabled={busy} className="rounded-xl border border-line px-4 py-2.5 text-sm disabled:opacity-60">Back to form</button>
            </div>
          </>}
      </div>
    )

  const err = (k: Field) => errors[k] && <p className="mt-1 text-xs text-rose-400">{errors[k]}</p>
  return (
    <form id="apply" onSubmit={submit} noValidate className="rounded-3xl border border-line bg-card/80 p-6 sm:p-7 backdrop-blur scroll-mt-24">
      <div className="mb-5">
        <h2 className="font-display text-xl font-bold">Apply for internship</h2>
        <p className="text-sm text-slate-400">Free to apply. Takes about a minute.</p>
      </div>
      <input name="website" tabIndex={-1} autoComplete="off" aria-hidden className="hidden" />
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block text-sm">Full name
          <input name="name" autoComplete="name" className={box} placeholder="Your full name" aria-invalid={!!errors.name} />{err('name')}
        </label>
        <label className="block text-sm">Email address
          <input name="email" type="email" autoComplete="email" className={box} placeholder="you@example.com" aria-invalid={!!errors.email} />{err('email')}
        </label>
        <label className="block text-sm">Phone number
          <input name="phone" type="tel" autoComplete="tel" inputMode="numeric" className={box} placeholder="98860 94611" aria-invalid={!!errors.phone} />{err('phone')}
        </label>
        <label className="block text-sm">College / university
          <input name="college" className={box} placeholder="Your college name" aria-invalid={!!errors.college} />{err('college')}
        </label>
        <label className="block text-sm">Year of study
          <select name="yearOfStudy" defaultValue="" className={box}><option value="" disabled>Select year</option>{yearsOfStudy.map(y => <option key={y}>{y}</option>)}</select>{err('yearOfStudy')}
        </label>
        <label className="block text-sm">Engineering branch
          <select name="branch" defaultValue="" className={box}><option value="" disabled>Select branch</option>{branches.map(b => <option key={b}>{b}</option>)}</select>{err('branch')}
        </label>
        <label className="block text-sm">Duration
          <select name="duration" defaultValue="" className={box}><option value="" disabled>Select duration</option>{durations.map(d => <option key={d}>{d}</option>)}</select>{err('duration')}
        </label>
        <label className="block text-sm">Interested domain
          <select name="interestedDomain" value={domain} onChange={e => setDomain(e.target.value)} className={box}><option value="" disabled>Select a domain</option>{interestedDomains.map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select>{err('interestedDomain')}
        </label>
      </div>
      {WHATSAPP_ENABLED&&<label className="mt-4 flex items-start gap-2 text-xs leading-5 text-slate-400">
        <input name="whatsappOptIn" type="checkbox" className="mt-1 accent-amber-400" />
        <span>I agree to receive my application confirmation and selected-track details on WhatsApp. I can opt out at any time by replying STOP.</span>
      </label>}
      {fail && <p className="mt-4 text-sm text-rose-400" role="alert">{fail}</p>}
      <button disabled={busy} className="mt-5 w-full rounded-xl bg-amber-400 py-3 text-sm font-semibold text-ink hover:bg-amber-500 disabled:opacity-60">
        {busy ? 'Submitting…' : 'Apply for internship'}
      </button>
      <p className="mt-4 text-center text-xs text-slate-500">Your details are used only to contact you about this internship.</p>
    </form>
  )
}
