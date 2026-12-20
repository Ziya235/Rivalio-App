export interface InfoItem {
  label: string
  value?: string | null
  /** Long text takes the whole row. */
  wide?: boolean
}

/** Read-only label and value pairs. */
export function InfoList({ items }: { items: InfoItem[] }) {
  return (
    <dl className="grid gap-x-8 sm:grid-cols-2">
      {items.map((item) => (
        <div key={item.label} className={`min-w-0 border-t border-default py-3 ${item.wide ? 'sm:col-span-2' : ''}`}>
          <dt className="text-xs text-tertiary">{item.label}</dt>
          <dd
            className={`mt-1 text-base [overflow-wrap:anywhere] whitespace-pre-line ${item.value ? 'text-primary' : 'text-tertiary'}`}
          >
            {item.value || '—'}
          </dd>
        </div>
      ))}
    </dl>
  )
}
