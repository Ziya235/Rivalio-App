import { useEffect, useRef, useState, type ChangeEvent, type KeyboardEvent } from 'react'
import { CalendarDays, ChevronDown, ChevronLeft, ChevronRight } from 'lucide-react'
import { Popover } from './Popover'
import { controlClass } from './controls'

const MONTHS = [
  'Yanvar', 'Fevral', 'Mart', 'Aprel', 'May', 'İyun',
  'İyul', 'Avqust', 'Sentyabr', 'Oktyabr', 'Noyabr', 'Dekabr',
]
const WEEKDAYS = ['B.e', 'Ç.a', 'Ç', 'C.a', 'C', 'Ş', 'B']
const HOURS = Array.from({ length: 24 }, (_, i) => pad(i))
const MINUTES = Array.from({ length: 12 }, (_, i) => pad(i * 5))
const DEFAULT_TIME = '12:00'

function pad(value: number, length = 2) {
  return String(value).padStart(length, '0')
}

function isoDate(date: Date) {
  return `${pad(date.getFullYear(), 4)}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}

function fromIso(iso: string) {
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso)
  return match ? new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3])) : null
}

/** "2026-05-09T19:30" -> "09.05.2026 19:30" */
function toText(value: string, withTime: boolean) {
  const match = /^(\d{4})-(\d{2})-(\d{2})(?:T(\d{2}:\d{2}))?/.exec(value)
  if (!match) return ''
  const date = `${match[3]}.${match[2]}.${match[1]}`
  return withTime && match[4] ? `${date} ${match[4]}` : date
}

/** The same value a native date / datetime-local input would give, or '' while incomplete. */
function toValue(text: string, withTime: boolean) {
  const match = /^(\d{2})\.(\d{2})\.(\d{4})(?: (\d{2}):(\d{2}))?$/.exec(text)
  if (!match || (withTime && !match[4])) return ''
  const [, day, month, year, hour, minute] = match
  const date = new Date(Number(year), Number(month) - 1, Number(day))
  if (Number(year) < 1000 || date.getMonth() !== Number(month) - 1 || date.getDate() !== Number(day)) return ''
  if (!withTime) return `${year}-${month}-${day}`
  if (Number(hour) > 23 || Number(minute) > 59) return ''
  return `${year}-${month}-${day}T${hour}:${minute}`
}

/** Puts the separators in while typing; "5.6." becomes "05.06". */
function maskText(raw: string, withTime: boolean) {
  const padded = raw.replace(/(^|\D)(\d)(?=\D)/g, (_, before: string, digit: string) => `${before}0${digit}`)
  const digits = padded.replace(/\D/g, '').slice(0, withTime ? 12 : 8)
  const date = [digits.slice(0, 2), digits.slice(2, 4), digits.slice(4, 8)].filter(Boolean).join('.')
  const time = [digits.slice(8, 10), digits.slice(10, 12)].filter(Boolean).join(':')
  return time ? `${date} ${time}` : date
}

/**
 * Brand replacement for type="date" and type="datetime-local". Shows gg.aa.iiii and
 * 24-hour time, but reads and reports the same value strings as the native inputs.
 */
export function DateInput({
  id,
  value,
  onChange,
  withTime = false,
  min,
  required,
  disabled,
  readOnly,
  invalid,
}: {
  id?: string
  value: string
  onChange: (event: { target: { value: string } }) => void
  withTime?: boolean
  min?: string
  required?: boolean
  disabled?: boolean
  readOnly?: boolean
  invalid?: boolean
}) {
  const anchorRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const [open, setOpen] = useState(false)
  const [text, setText] = useState(() => toText(value, withTime))
  const [known, setKnown] = useState(value)

  // The parent changed the value (reset, cancel, load): show it instead of the draft.
  if (value !== known) {
    setKnown(value)
    setText(toText(value, withTime))
  }

  const format = withTime ? 'gg.aa.iiii ss:dd' : 'gg.aa.iiii'
  const problem =
    text && !toValue(text, withTime)
      ? `Tarixi ${format} formatında yaz`
      : value && min && value < min
        ? `Ən erkən vaxt: ${toText(min, withTime)}`
        : ''

  useEffect(() => {
    inputRef.current?.setCustomValidity(problem)
  }, [problem])

  const commit = (nextText: string) => {
    setText(nextText)
    const next = toValue(nextText, withTime)
    if (next !== known) {
      setKnown(next)
      onChange({ target: { value: next } })
    }
  }

  const handleText = (event: ChangeEvent<HTMLInputElement>) => {
    const { value: raw, selectionStart } = event.target
    // Mask only while typing at the end; an edit in the middle stays as typed until blur.
    const atEnd = selectionStart === null || selectionStart >= raw.length
    commit(atEnd ? maskText(raw, withTime) : raw.replace(/[^\d.: ]/g, '').slice(0, 16))
  }

  const close = () => {
    setOpen(false)
    inputRef.current?.focus()
  }

  const pickDay = (iso: string) => {
    if (!withTime) {
      commit(toText(iso, false))
      close()
      return
    }
    const time = value.slice(11, 16) || DEFAULT_TIME
    commit(toText(`${iso}T${time}`, true))
  }

  const pickTime = (time: string) => {
    const day = value.slice(0, 10) || min?.slice(0, 10) || isoDate(new Date())
    commit(toText(`${day}T${time}`, true))
  }

  return (
    <div ref={anchorRef} className="relative">
      <input
        ref={inputRef}
        id={id}
        type="text"
        inputMode="numeric"
        autoComplete="off"
        placeholder={format}
        value={text}
        onChange={handleText}
        onMouseDown={(event) => {
          // First click selects the whole date, so typing replaces it; the next click places the caret.
          if (readOnly || !text || document.activeElement === event.currentTarget) return
          event.preventDefault()
          event.currentTarget.focus()
          event.currentTarget.select()
        }}
        onBlur={() => text && !toValue(text, withTime) && commit(maskText(`${text} `, withTime))}
        required={required}
        disabled={disabled}
        readOnly={readOnly}
        aria-invalid={invalid || undefined}
        className={`${controlClass} h-10 pl-3 pr-10 text-sm tabular-nums ${invalid ? 'border-danger' : ''} ${
          readOnly ? 'cursor-default opacity-70' : ''
        }`}
      />
      <button
        type="button"
        aria-label="Təqvimi aç"
        aria-haspopup="dialog"
        aria-expanded={open}
        disabled={disabled || readOnly}
        onClick={() => setOpen(true)}
        className="absolute right-1 top-1 flex h-8 w-8 cursor-pointer items-center justify-center rounded-sm text-tertiary hover:bg-surface-3 hover:text-primary disabled:pointer-events-none"
      >
        <CalendarDays aria-hidden="true" className="h-4 w-4" />
      </button>
      {open ? (
        <Popover anchorRef={anchorRef} onClose={close}>
          <div role="dialog" aria-label="Tarix seç" className="flex gap-3 p-3">
            <Calendar value={value.slice(0, 10)} min={min?.slice(0, 10)} onPick={pickDay} />
            {withTime ? <TimeColumns value={value.slice(11, 16)} onPick={pickTime} onDone={close} /> : null}
          </div>
        </Popover>
      ) : null}
    </div>
  )
}

function Calendar({ value, min, onPick }: { value: string; min?: string; onPick: (iso: string) => void }) {
  const today = isoDate(new Date())
  const [view, setView] = useState<'days' | 'months' | 'years'>('days')
  const [cursor, setCursor] = useState(() => fromIso(value) ?? fromIso(min ?? '') ?? new Date())
  const gridRef = useRef<HTMLDivElement>(null)
  const moveFocus = useRef(true)

  const year = cursor.getFullYear()
  const month = cursor.getMonth()
  const cursorIso = isoDate(cursor)

  useEffect(() => {
    if (view === 'years') {
      gridRef.current?.querySelector('[aria-pressed="true"]')?.scrollIntoView({ block: 'center' })
    } else if (view === 'days' && moveFocus.current) {
      moveFocus.current = false
      gridRef.current?.querySelector<HTMLElement>(`[data-day="${cursorIso}"]`)?.focus({ preventScroll: true })
    }
  }, [view, cursorIso])

  /** Same day in another month, clamped to that month's length. */
  const goTo = (nextYear: number, nextMonth: number) => {
    const last = new Date(nextYear, nextMonth + 1, 0).getDate()
    setCursor(new Date(nextYear, nextMonth, Math.min(cursor.getDate(), last)))
  }

  const onKeyDown = (event: KeyboardEvent) => {
    const steps: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }
    if (steps[event.key]) {
      event.preventDefault()
      moveFocus.current = true
      setCursor(new Date(year, month, cursor.getDate() + steps[event.key]))
    } else if (event.key === 'PageUp' || event.key === 'PageDown') {
      event.preventDefault()
      moveFocus.current = true
      goTo(year, month + (event.key === 'PageUp' ? -1 : 1))
    }
  }

  const leading = (new Date(year, month, 1).getDay() + 6) % 7
  const dayCount = new Date(year, month + 1, 0).getDate()
  const thisYear = new Date().getFullYear()
  const firstYear = Math.min(min ? Number(min.slice(0, 4)) : 1930, year)
  const years = Array.from({ length: Math.max(thisYear + 5, year) - firstYear + 1 }, (_, i) => firstYear + i)

  const navButton =
    'flex h-8 w-8 cursor-pointer items-center justify-center rounded-sm text-secondary hover:bg-surface-3 hover:text-primary'
  const cell = (selected: boolean) =>
    `flex h-8 cursor-pointer items-center justify-center rounded-sm text-sm ${
      selected ? 'bg-brand font-semibold text-on-brand' : 'hover:bg-surface-3'
    }`

  return (
    <div className="w-[224px]">
      <div className="mb-2 flex items-center justify-between">
        <button type="button" aria-label="Əvvəlki ay" onClick={() => goTo(year, month - 1)} className={navButton}>
          <ChevronLeft aria-hidden="true" className="h-4 w-4" />
        </button>
        <button
          type="button"
          aria-label={`${MONTHS[month]} ${year}, ili və ayı dəyiş`}
          onClick={() => setView(view === 'days' ? 'years' : 'days')}
          className="flex h-8 cursor-pointer items-center gap-1 rounded-sm px-2 text-sm font-semibold hover:bg-surface-3"
        >
          {MONTHS[month]} {year}
          <ChevronDown aria-hidden="true" className={`h-3.5 w-3.5 text-tertiary ${view === 'days' ? '' : 'rotate-180'}`} />
        </button>
        <button type="button" aria-label="Növbəti ay" onClick={() => goTo(year, month + 1)} className={navButton}>
          <ChevronRight aria-hidden="true" className="h-4 w-4" />
        </button>
      </div>

      <div ref={gridRef} className="h-[216px] overflow-y-auto">
        {view === 'days' ? (
          <div className="grid grid-cols-7" onKeyDown={onKeyDown}>
            {WEEKDAYS.map((day) => (
              <span key={day} className="flex h-6 items-center justify-center text-xs text-tertiary">
                {day}
              </span>
            ))}
            {Array.from({ length: leading }, (_, i) => (
              <span key={`empty-${i}`} />
            ))}
            {Array.from({ length: dayCount }, (_, i) => {
              const iso = `${pad(year, 4)}-${pad(month + 1)}-${pad(i + 1)}`
              const tooEarly = min ? iso < min : false
              return (
                <button
                  key={iso}
                  type="button"
                  data-day={iso}
                  tabIndex={iso === cursorIso ? 0 : -1}
                  aria-label={`${i + 1} ${MONTHS[month]} ${year}`}
                  aria-pressed={iso === value}
                  aria-disabled={tooEarly || undefined}
                  onClick={() => {
                    if (tooEarly) return
                    setCursor(new Date(year, month, i + 1))
                    onPick(iso)
                  }}
                  className={
                    tooEarly
                      ? 'flex h-8 cursor-not-allowed items-center justify-center rounded-sm text-sm text-tertiary opacity-50'
                      : `${cell(iso === value)} ${iso === today && iso !== value ? 'font-semibold text-brand' : ''}`
                  }
                >
                  {i + 1}
                </button>
              )
            })}
          </div>
        ) : view === 'years' ? (
          <div className="grid grid-cols-4 gap-1">
            {years.map((item) => (
              <button
                key={item}
                type="button"
                aria-pressed={item === year}
                onClick={() => {
                  goTo(item, month)
                  setView('months')
                }}
                className={cell(item === year)}
              >
                {item}
              </button>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-1">
            {MONTHS.map((name, index) => (
              <button
                key={name}
                type="button"
                aria-pressed={index === month}
                onClick={() => {
                  goTo(year, index)
                  moveFocus.current = true
                  setView('days')
                }}
                className={cell(index === month)}
              >
                {name}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

function TimeColumns({
  value,
  onPick,
  onDone,
}: {
  value: string
  onPick: (time: string) => void
  onDone: () => void
}) {
  const rootRef = useRef<HTMLDivElement>(null)
  const [hour, minute] = (value || DEFAULT_TIME).split(':')
  const minutes = MINUTES.includes(minute) ? MINUTES : [...MINUTES, minute].sort()

  useEffect(() => {
    rootRef.current?.querySelectorAll('[aria-pressed="true"]').forEach((node) => node.scrollIntoView({ block: 'center' }))
  }, [])

  const column = (label: string, items: string[], selected: string, toTime: (item: string) => string) => (
    <div role="group" aria-label={label} className="flex h-[216px] flex-col gap-0.5 overflow-y-auto">
      {items.map((item) => (
        <button
          key={item}
          type="button"
          aria-pressed={value !== '' && item === selected}
          onClick={() => onPick(toTime(item))}
          className={`flex h-8 w-9 shrink-0 cursor-pointer items-center justify-center rounded-sm text-sm tabular-nums ${
            value !== '' && item === selected ? 'bg-brand font-semibold text-on-brand' : 'hover:bg-surface-3'
          }`}
        >
          {item}
        </button>
      ))}
    </div>
  )

  return (
    <div ref={rootRef} className="border-l border-default pl-2">
      <button
        type="button"
        onClick={onDone}
        className="mb-2 h-8 w-full cursor-pointer rounded-sm text-sm font-semibold text-brand hover:bg-surface-3"
      >
        Hazırdır
      </button>
      <div className="flex gap-1">
        {column('Saat', HOURS, hour, (item) => `${item}:${minute}`)}
        {column('Dəqiqə', minutes, minute, (item) => `${hour}:${item}`)}
      </div>
    </div>
  )
}
