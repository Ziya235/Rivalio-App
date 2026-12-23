import { useEffect } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { ArrowRight, CalendarDays } from 'lucide-react'
import { buttonClass } from '../../components/controls'
import type { LegalDoc } from './types'

const OTHER_DOC = {
  '/privacy': { label: 'İstifadə Şərtləri', to: '/terms' },
  '/terms': { label: 'Məxfilik Siyasəti', to: '/privacy' },
} as const

/** Shared layout of the legal pages: header, contents and numbered sections. */
export function LegalPage({ doc }: { doc: LegalDoc }) {
  const { hash, pathname } = useLocation()
  const other = OTHER_DOC[pathname as keyof typeof OTHER_DOC]

  // The router does not scroll to #section on its own.
  useEffect(() => {
    if (!hash) {
      window.scrollTo(0, 0)
      return
    }
    document.getElementById(decodeURIComponent(hash.slice(1)))?.scrollIntoView()
  }, [hash, pathname])

  return (
    <div className="min-h-screen pt-24 pb-20 bg-bg">
      <div className="max-w-[1080px] mx-auto px-4 sm:px-6 lg:px-8">
        <header className="mb-10 max-w-[720px]">
          <p className="text-caption uppercase mb-4 text-brand">{doc.eyebrow}</p>
          <h1 className="font-display text-h1 mb-4 text-primary">{doc.title}</h1>
          <p className="text-lg leading-relaxed text-secondary">{doc.intro}</p>
          <p className="mt-4 inline-flex items-center gap-2 text-sm text-tertiary">
            <CalendarDays size={16} aria-hidden="true" />
            Son yenilənmə: {doc.updated}
          </p>
        </header>

        <div className="grid gap-8 lg:grid-cols-[240px_1fr]">
          <nav aria-label="Mündəricat" className="lg:sticky lg:top-24 lg:self-start">
            <div className="rounded-lg border border-default bg-surface-1 p-4">
              <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-tertiary">Mündəricat</p>
              <ol className="grid gap-1 sm:grid-cols-2 lg:grid-cols-1">
                {doc.sections.map((section, index) => (
                  <li key={section.id}>
                    <a
                      href={`#${section.id}`}
                      className="flex gap-2 rounded-sm px-2 py-1.5 text-sm text-secondary transition-colors hover:bg-surface-2 hover:text-primary"
                    >
                      <span className="tabular-nums text-tertiary">{index + 1}.</span>
                      {section.title}
                    </a>
                  </li>
                ))}
              </ol>
            </div>
          </nav>

          <article className="min-w-0">
            {doc.sections.map((section, index) => (
              <section
                key={section.id}
                id={section.id}
                className="scroll-mt-24 border-b border-default py-7 first:pt-0 last:border-b-0"
              >
                <h2 className="font-display text-h3 mb-3 text-primary">
                  <span className="mr-2 tabular-nums text-brand">{index + 1}.</span>
                  {section.title}
                </h2>
                {section.paragraphs?.map((text) => (
                  <p key={text} className="mb-3 leading-relaxed text-secondary">
                    {text}
                  </p>
                ))}
                {section.items ? (
                  <ul className="mb-3 space-y-2">
                    {section.items.map((item) => (
                      <li key={item} className="flex gap-3 leading-relaxed text-secondary">
                        <span aria-hidden="true" className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-brand" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                ) : null}
                {section.after ? <p className="leading-relaxed text-secondary">{section.after}</p> : null}
                {section.link ? (
                  <Link
                    to={section.link.to}
                    className="mt-2 inline-flex items-center gap-1.5 text-sm font-semibold text-brand hover:underline"
                  >
                    {section.link.label}
                    <ArrowRight size={15} />
                  </Link>
                ) : null}
              </section>
            ))}

            <div className="mt-6 flex flex-col gap-4 rounded-lg border border-default bg-surface-1 p-6 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="font-semibold text-primary">Sualın var?</p>
                <p className="text-sm text-secondary">Ən çox verilən suallara FAQ bölməsində cavab vermişik.</p>
              </div>
              <div className="flex flex-wrap gap-2">
                <Link
                  to="/faq"
                  className={buttonClass('outline', 'md')}
                >
                  FAQ
                </Link>
                {other ? (
                  <Link
                    to={other.to}
                    className={buttonClass('primary', 'md')}
                  >
                    {other.label}
                    <ArrowRight size={16} />
                  </Link>
                ) : null}
              </div>
            </div>
          </article>
        </div>
      </div>
    </div>
  )
}
