import { Link } from 'react-router-dom'
import { ChevronRight } from 'lucide-react'

export function Breadcrumbs({ items, className = '' }: { items: { label: string; to?: string }[]; className?: string }) {
  return (
    <nav aria-label="Naviqasiya yolu" className={className}>
      <ol className="flex min-w-0 items-center gap-1.5 text-sm">
        {items.map((item, index) => (
          <li key={index} className={`flex items-center gap-1.5 ${item.to ? 'shrink-0' : 'min-w-0'}`}>
            {index > 0 ? <ChevronRight aria-hidden="true" size={14} className="shrink-0 text-tertiary" /> : null}
            {item.to ? (
              <Link to={item.to} className="rounded-sm text-secondary hover:text-primary">
                {item.label}
              </Link>
            ) : (
              <span aria-current="page" className="truncate font-medium text-primary">
                {item.label}
              </span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  )
}
