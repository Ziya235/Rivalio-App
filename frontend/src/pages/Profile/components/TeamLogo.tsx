import { mediaUrl } from '../../../api/base'

export function TeamLogo({
  src,
  name,
  size = 'md',
}: {
  src: string | null
  name: string
  size?: 'md' | 'sm'
}) {
  const box = size === 'sm' ? 'w-10 h-10' : 'w-12 h-12'
  if (src) {
    return <img src={mediaUrl(src)} alt={name} className={`${box} rounded-md object-cover`} />
  }
  return (
    <div
      className={`${box} rounded-md flex items-center justify-center font-bold shrink-0 bg-brand-muted text-brand`}
    >
      {name.slice(0, 1).toUpperCase()}
    </div>
  )
}
