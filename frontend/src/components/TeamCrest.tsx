import { mediaUrl } from '../api/base'
import { teamInitialTone } from '../lib/teamAvatar'

const SIZES = {
  sm: 'h-8 w-8 rounded-md text-xs',
  md: 'h-12 w-12 rounded-md text-lg',
  lg: 'h-16 w-16 rounded-lg text-2xl',
}

/** Team logo, or its first letter on a colour that always belongs to that name. */
export function TeamCrest({ name, logo, size = 'md' }: { name: string; logo?: string | null; size?: keyof typeof SIZES }) {
  const src = mediaUrl(logo)
  return src ? (
    <img src={src} alt="" className={`${SIZES[size]} shrink-0 object-cover`} />
  ) : (
    <span
      aria-hidden="true"
      className={`${SIZES[size]} flex shrink-0 items-center justify-center font-bold ${teamInitialTone(name)}`}
    >
      {name.trim().slice(0, 1).toLocaleUpperCase('az')}
    </span>
  )
}
