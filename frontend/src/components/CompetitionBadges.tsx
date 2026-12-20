import { Globe, Lock } from 'lucide-react'
import { COMPETITION_PHASE_LABEL, visibilityLabel, type CompetitionPhase } from '../lib/competitionStatus'
import { Badge, type BadgeVariant } from './ui'

const PHASE_VARIANT: Record<CompetitionPhase, BadgeVariant> = {
  PLANNED: 'warning',
  ONGOING: 'success',
  FINISHED: 'neutral',
}

/** Planned, ongoing or finished; the same colours for leagues and championships. */
export function PhaseBadge({ phase, label }: { phase: CompetitionPhase; label?: string }) {
  return <Badge variant={PHASE_VARIANT[phase]}>{label ?? COMPETITION_PHASE_LABEL[phase]}</Badge>
}

export function VisibilityBadge({ visibility }: { visibility: string | null | undefined }) {
  const Icon = visibility === 'PUBLIC' ? Globe : Lock
  return (
    <Badge variant="neutral">
      <Icon aria-hidden="true" size={11} />
      {visibilityLabel(visibility)}
    </Badge>
  )
}
