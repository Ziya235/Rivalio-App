export function BrandMark({
  compact = false,
}: {
  compact?: boolean
}) {
  const box = compact ? 'w-9 h-9' : 'w-10 h-10'
  const title = compact ? 'text-2xl' : 'text-2xl'

  return (
    <div className="flex items-center gap-2.5">
      <div
        className={`${box} rounded-md flex items-center justify-center font-display font-bold bg-brand text-on-brand`}
      >
        R
      </div>
      <span className={`font-display font-bold ${title} text-primary`}>
        Rival
        <span
          className={
            'text-brand'
          }
        >
          io
        </span>
      </span>
    </div>
  )
}
