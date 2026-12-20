import type { ReactNode } from 'react'

/** Placeholder shapes shown while data loads, sized like the content they stand for. */
export function Skeleton({ className = '' }: { className?: string }) {
  return <span aria-hidden="true" className={`block animate-pulse bg-surface-3 ${className.includes('rounded-') ? '' : 'rounded-sm'} ${className}`} />
}

function Loading({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <div role="status" aria-label="Yüklənir" className={className}>
      {children}
    </div>
  )
}

const times = (count: number) => Array.from({ length: count }, (_, index) => index)

/** Rows of a table or list: avatar, name, a few values. */
export function SkeletonRows({ rows = 6 }: { rows?: number }) {
  return (
    <Loading className="divide-y divide-default">
      {times(rows).map((row) => (
        <div key={row} className="flex h-14 items-center gap-3 px-4">
          <Skeleton className="h-8 w-8 rounded-full" />
          <Skeleton className={`h-3.5 ${row % 2 ? 'w-32' : 'w-40'}`} />
          <Skeleton className="ml-auto h-3.5 w-10" />
          <Skeleton className="hidden h-3.5 w-10 sm:block" />
          <Skeleton className="hidden h-3.5 w-16 sm:block" />
        </div>
      ))}
    </Loading>
  )
}

export function SkeletonTable({ rows }: { rows?: number }) {
  return (
    <div className="overflow-hidden rounded-lg border border-default bg-surface-1">
      <SkeletonRows rows={rows} />
    </div>
  )
}

export function SkeletonCards({ count = 6, className = 'grid gap-4 sm:grid-cols-2 lg:grid-cols-3' }: { count?: number; className?: string }) {
  return (
    <Loading className={className}>
      {times(count).map((card) => (
        <div key={card} className="rounded-lg border border-default bg-surface-1 p-5">
          <div className="flex items-center gap-3">
            <Skeleton className="h-11 w-11 rounded-full" />
            <div className="flex-1 space-y-2">
              <Skeleton className="h-4 w-2/3" />
              <Skeleton className="h-3 w-1/3" />
            </div>
          </div>
          <Skeleton className="mt-5 h-3 w-full" />
          <Skeleton className="mt-2 h-3 w-1/2" />
        </div>
      ))}
    </Loading>
  )
}

/** A detail page: title, badges, tabs and the first table. */
export function SkeletonPage() {
  return (
    <div className="text-left">
      <div className="mb-6 flex items-center gap-4">
        <Skeleton className="h-16 w-16 rounded-lg" />
        <div className="space-y-3">
          <Skeleton className="h-7 w-48 sm:w-72" />
          <Skeleton className="h-4 w-36" />
        </div>
      </div>
      <div className="mb-5 flex gap-6 overflow-hidden border-b border-default pb-3">
        {times(4).map((tab) => (
          <Skeleton key={tab} className="h-4 w-20 shrink-0" />
        ))}
      </div>
      <SkeletonTable rows={6} />
    </div>
  )
}
