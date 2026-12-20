import { Badge } from './ui'

/** One badge for a sport everywhere: open sports are lime, the rest are neutral. */
export function SportStatusBadge({ available, className }: { available: boolean; className?: string }) {
  return (
    <Badge variant={available ? 'brand' : 'neutral'} className={className}>
      {available ? 'Aktiv' : 'Tezliklə'}
    </Badge>
  )
}
