import type { ReactNode } from 'react'
import teamPhoto from '../assets/voleyball.avif'
import { BrandMark } from './BrandMark'

const STATS = ['2,500+ Oyunçu', '350+ Komanda', '120+ Liqa']

/** Split screen shared by login and registration: photo on the left, form on the right. */
export function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="relative grid min-h-dvh bg-bg lg:h-dvh lg:grid-cols-2 lg:overflow-hidden">
      <div data-theme="dark" className="relative hidden min-h-0 overflow-hidden bg-bg lg:block">
        {/* Duotone: the grey photo is tinted lime in the lights and violet in the shadows. */}
        <div aria-hidden="true" className="absolute inset-0 isolate">
          <img src={teamPhoto} alt="" className="h-full w-full object-cover object-[46%_50%] brightness-[1.4] contrast-125 grayscale" />
          <div className="absolute inset-0 bg-brand mix-blend-multiply" />
          <div className="absolute inset-0 bg-glow-violet/45 mix-blend-screen" />
        </div>
        <div className="absolute inset-0 bg-gradient-to-t from-bg via-bg/40 to-transparent" />
        <div className="absolute inset-x-0 top-0 h-48 bg-gradient-to-b from-bg/85 to-transparent" />
        <div className="absolute inset-0 flex flex-col justify-between p-12">
          <BrandMark />
          <div>
            <h2 className="mb-3 font-display text-h1 text-primary">
              Oyunun sənin
              <br />
              <span className="text-brand">üçün başlasın</span>
            </h2>
            <p className="mb-6 max-w-sm text-base text-secondary">
              Rivalio-ya qoşul. Oyunçu tap, komanda qur, rəqib axtar.
            </p>
            <div className="flex flex-wrap gap-3">
              {STATS.map((stat) => (
                <div key={stat} className="rounded-md bg-surface-3 px-3 py-2 text-xs font-medium text-primary">
                  {stat}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="relative z-10 flex min-h-0 justify-center overflow-y-auto p-6 sm:p-12">
        <div className="my-auto w-full max-w-md">
          <div className="mb-10 lg:hidden">
            <BrandMark compact />
          </div>
          {children}
        </div>
      </div>
    </div>
  )
}
