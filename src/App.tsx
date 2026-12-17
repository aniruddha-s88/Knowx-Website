import { useState } from 'react'
import ApplyForm from './ApplyForm'
import StudentAssistant from './StudentAssistant'
import { PHONE, nav, stats, why, takeaways, info, faq, tracks, type TrackId } from './data'

const paths = ['M0 120H220L260 160H520L560 120H900L940 160H1200', 'M0 430H160L200 390H480L520 430H760L800 470H1200', 'M300 700V570L340 530H700L740 570V700']
const dots: [number, number][] = [[220, 120], [560, 120], [900, 120], [160, 430], [520, 430], [800, 470], [340, 530]]

function Section({ id, title, sub, children }: { id?: string; title: string; sub?: string; children: React.ReactNode }) {
  return (
    <section id={id} className="mx-auto max-w-6xl px-5 py-16 sm:py-20 scroll-mt-16">
      <h2 className="font-display text-3xl sm:text-4xl font-bold max-w-2xl leading-tight">{title}</h2>
      {sub && <p className="mt-3 max-w-2xl text-slate-400">{sub}</p>}
      <div className="mt-10">{children}</div>
    </section>
  )
}

export default function App() {
  const [ph, setPh] = useState(0)
  const [trackId, setTrackId] = useState<TrackId>('iot')
  const track = tracks.find(item => item.id === trackId) ?? tracks[0]
  const phase = track.phases[ph]
  const go = 'rounded-xl bg-amber-400 px-4 py-2 text-sm font-semibold text-ink hover:bg-amber-500'
  function chooseTrack(id: TrackId) {
    setTrackId(id)
    setPh(0)
  }
  return (
    <>
      <header className="sticky top-0 z-40 border-b border-line bg-ink/80 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center gap-6 px-5 py-3">
          <a href="#top" className="font-display font-bold text-lg">Knowx <span className="text-slate-400 font-medium text-sm hidden sm:inline">AI | Electronics | Embedded</span></a>
          <nav className="ml-auto hidden md:flex gap-6 text-sm text-slate-300">{nav.map(([l, h]) => <a key={h} href={`#${h}`} className="hover:text-white">{l}</a>)}</nav>
          <a href={`tel:${PHONE.replace(/\s/g, '')}`} className="hidden lg:block text-sm text-slate-300">{PHONE}</a>
          <a href="#apply" className={go + ' ml-auto md:ml-0'}>Apply for internship</a>
        </div>
      </header>

      <main id="top">
        <div className="relative overflow-hidden">
          <svg className="absolute inset-0 h-full w-full opacity-60" viewBox="0 0 1200 700" preserveAspectRatio="xMidYMid slice" fill="none" aria-hidden>
            {paths.map(d => <path key={d} d={d} stroke="#1f2a4d" strokeWidth="2" />)}
            {paths.map(d => <path key={d + 'a'} d={d} stroke="#FFB020" strokeWidth="2" className="trace" />)}
            {dots.map(([x, y]) => <circle key={`${x}${y}`} cx={x} cy={y} r="5" fill="#0A0F1E" stroke="#FFB020" strokeWidth="2" />)}
          </svg>
          <div className="relative mx-auto grid max-w-6xl gap-10 px-5 py-14 sm:py-20 lg:grid-cols-[1.15fr_.85fr] lg:items-center">
            <div>
              <p className="inline-block rounded-full border border-line bg-card/70 px-3 py-1 text-sm text-sky-300">{track.heroBadge}</p>
              <h1 className="font-display mt-5 text-4xl sm:text-6xl font-extrabold leading-[1.05]">{track.heroTitle} <span className="text-amber-400">{track.heroHighlight}</span></h1>
              <p className="mt-5 max-w-xl text-lg text-slate-300">{track.description}</p>
              <ul className="mt-6 flex flex-wrap gap-2 text-sm text-slate-300">{track.chips.map(c => <li key={c} className="rounded-full border border-line px-3 py-1">{c}</li>)}</ul>
              <div className="mt-8 flex flex-wrap gap-3"><a href="#apply" className={go + ' px-6 py-3'}>Apply for internship</a><a href="#curriculum" className="rounded-xl border border-line px-6 py-3 text-sm font-semibold hover:bg-white/5">Explore curriculum</a></div>
            </div>
            <ApplyForm selectedDomain={track.applicationDomain} />
          </div>
        </div>

        <Section id="tracks" title="Choose the product you want to build." sub="One guided, end-to-end experience. Pick a track to explore its projects, curriculum and tools.">
          <div className="grid gap-4 md:grid-cols-3">
            {tracks.map(item => {
              const selected = track.id === item.id
              const accent = item.id === 'iot'
                ? 'text-amber-300 border-amber-300/40 bg-amber-300/10'
                : item.id === 'fullstack'
                  ? 'text-sky-300 border-sky-300/40 bg-sky-300/10'
                  : 'text-violet-300 border-violet-300/40 bg-violet-300/10'
              return (
                <button key={item.id} type="button" aria-pressed={selected} onClick={() => chooseTrack(item.id)} className={`group rounded-2xl border p-5 text-left transition hover:-translate-y-1 hover:bg-white/[0.04] ${selected ? 'border-amber-300/70 bg-card shadow-lg shadow-amber-950/20' : 'border-line bg-card/60'}`}>
                  <div className="flex items-start justify-between gap-3">
                    <span className={`grid h-12 min-w-12 place-items-center rounded-xl border px-2 font-display text-lg font-bold ${accent}`}>{item.icon}</span>
                    <span className={`rounded-full border px-2.5 py-1 text-xs ${selected ? 'border-amber-300/40 text-amber-200' : 'border-line text-slate-400'}`}>{selected ? 'Selected track' : 'Explore track'}</span>
                  </div>
                  <h3 className="font-display mt-5 text-lg font-bold">{item.name}</h3>
                  <p className="mt-1 text-sm text-slate-300">{item.tagline}</p>
                  <p className="mt-3 min-h-12 text-sm leading-6 text-slate-400">{item.description}</p>
                  <span className={`mt-4 inline-flex items-center gap-2 text-sm font-semibold ${selected ? 'text-amber-300' : 'text-slate-300 group-hover:text-white'}`}>View track <span aria-hidden>→</span></span>
                </button>
              )
            })}
          </div>
        </Section>

        <div className="border-y border-line bg-card/50"><dl className="mx-auto grid max-w-6xl grid-cols-2 gap-6 px-5 py-8 md:grid-cols-4">{stats.map(([a, b]) => <div key={a}><dt className="font-display text-xl font-bold">{a}</dt><dd className="text-sm text-slate-400">{b}</dd></div>)}</dl></div>

        <Section title="An internship where you build, test and learn." sub="Move beyond observation-based internships. You work in a practical product-development environment built around real electronics workflows.">
          <div className="grid gap-5 md:grid-cols-3">{why.map(([i, t, d]) => <div key={t} className="rounded-2xl border border-line bg-card p-6"><div className="text-3xl">{i}</div><h3 className="font-display mt-4 text-lg font-bold">{t}</h3><p className="mt-2 text-sm text-slate-400">{d}</p></div>)}</div>
        </Section>

        <Section title={`What you’ll learn in ${track.name}.`} sub="Build the skills, product thinking and practical engineering habits to take a project from idea to working demo.">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{track.learn.map(([i, t, d]) => <div key={t} className="flex gap-4 rounded-2xl border border-line bg-card/50 p-5"><div className="text-2xl">{i}</div><div><h3 className="font-semibold">{t}</h3><p className="mt-1 text-sm text-slate-400">{d}</p></div></div>)}</div>
        </Section>

        <Section id="projects" title={track.projectsTitle} sub={track.projectsSub}>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{track.projects.map(p => (
            <article key={p.title} className="overflow-hidden rounded-2xl border border-line bg-card">
              <div className="grid h-28 place-items-center bg-gradient-to-br from-line to-card text-5xl">{p.icon}</div>
              <div className="p-5"><p className="text-sm text-sky-300">{p.area}</p><h3 className="font-display mt-1 text-lg font-bold">{p.title}</h3><p className="mt-2 text-sm text-slate-400">{p.text}</p>
                <ul className="mt-4 flex flex-wrap gap-1.5 text-xs">{p.stack.map(s => <li key={s} className="rounded-md bg-white/5 px-2 py-1">{s}</li>)}</ul></div>
            </article>))}</div>
        </Section>

        <Section id="curriculum" title={track.curriculumTitle} sub={track.curriculumSub}>
          <div role="tablist" aria-label={`${track.name} curriculum phases`} className="flex flex-wrap gap-2">{track.phases.map((p, i) => <button key={p.name} type="button" role="tab" aria-selected={i === ph} onClick={() => setPh(i)} className={`rounded-full border px-4 py-1.5 text-sm ${i === ph ? 'border-amber-400 bg-amber-400 text-ink font-semibold' : 'border-line text-slate-300 hover:bg-white/5'}`}>{p.name}: {p.range}</button>)}</div>
          <h3 className="font-display mt-6 text-2xl font-bold">{phase.title}</h3><p className="mt-1 max-w-2xl text-slate-400">{phase.text}</p>
          <ol className="mt-6 grid gap-4 md:grid-cols-2">{phase.weeks.map(([t, d], i) => <li key={t} className="rounded-2xl border border-line bg-card p-5"><p className="text-sm text-amber-400 font-semibold">Week {ph * 4 + i + 1}</p><h4 className="mt-1 font-semibold">{t}</h4><p className="mt-2 text-sm text-slate-400"><span className="text-slate-200">Deliverable:</span> {d}</p></li>)}</ol>
          <a href="#apply" className={go + ' mt-8 inline-block px-6 py-3'}>Apply to build your product</a>
        </Section>

        <Section id="tech" title={track.techTitle} sub={track.techSub}>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{track.tools.map(([g, l]) => <div key={g} className="rounded-2xl border border-line bg-card/50 p-5"><h3 className="font-semibold">{g}</h3><ul className="mt-3 flex flex-wrap gap-2 text-sm">{l.map(t => <li key={t} className="rounded-lg border border-line bg-card px-2.5 py-1 text-slate-300">{t}</li>)}</ul></div>)}</div>
        </Section>

        <Section title="More than a certificate. Evidence of what you can build." sub="Your final output depends on participation, project scope, lab access and meeting the programme requirements.">
          <ul className="grid gap-x-10 gap-y-6 md:grid-cols-2">{takeaways.map(([t, d]) => <li key={t} className="flex gap-3"><span className="mt-1 text-amber-400">✓</span><div><h3 className="font-semibold">{t}</h3><p className="text-sm text-slate-400">{d}</p></div></li>)}</ul>
        </Section>

        <Section title="Designed for students ready to build." sub="Apply to check eligibility, batch availability, schedules and current programme details.">
          <div className="grid gap-5 md:grid-cols-3">{info.map(([t, d]) => <div key={t} className="rounded-2xl border border-line bg-card p-5"><h3 className="font-display font-bold">{t}</h3><p className="mt-2 text-sm text-slate-400">{d}</p></div>)}</div>
        </Section>

        <Section id="faq" title="Questions before you apply?" sub="Still unsure? Send an enquiry and our team will help you.">
          <div className="max-w-3xl divide-y divide-line rounded-2xl border border-line">{faq.map(([q, a]) => <details key={q} className="group p-5"><summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-medium">{q}<span className="text-amber-400 transition group-open:rotate-45">+</span></summary><p className="mt-3 text-sm text-slate-400">{a}</p></details>)}</div>
        </Section>

        <section className="mx-auto max-w-6xl px-5 pb-20"><div className="rounded-3xl border border-line bg-gradient-to-br from-card to-ink p-10 text-center">
          <h2 className="font-display text-3xl sm:text-4xl font-bold">Stop watching projects online. Start building one.</h2>
          <p className="mx-auto mt-3 max-w-xl text-slate-400">Apply to speak with the Knowx team and find the right internship track for your goals. No payment is needed to submit an enquiry.</p>
          <div className="mt-6 flex flex-wrap justify-center gap-3"><a href="#apply" className={go + ' px-6 py-3'}>Apply for internship</a><a href={`tel:${PHONE.replace(/\s/g, '')}`} className="rounded-xl border border-line px-6 py-3 text-sm font-semibold hover:bg-white/5">Call our team</a></div></div></section>
      </main>

      <footer className="border-t border-line">
        <div className="mx-auto flex max-w-6xl flex-wrap justify-between gap-6 px-5 py-10 text-sm text-slate-400">
          <p className="max-w-sm"><span className="font-display font-bold text-slate-200">Knowx Innovations</span><br />Practical, mentor-guided product learning across electronics, full-stack development and agentic AI.</p>
          <p>Phone: {PHONE}<br />Bangalore, India<br /><a href="https://knowx-crm-platform-jnmq.vercel.app/" target="_blank" rel="noopener noreferrer" className="text-slate-300 hover:text-white">CRM login</a></p>
          <p>© 2026 Knowx Innovations. All rights reserved.</p>
        </div>
      </footer>
      <StudentAssistant />
    </>
  )
}
