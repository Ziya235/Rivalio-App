import { createLucideIcon, Trophy, Volleyball } from 'lucide-react'

// lucide has no icon for these sports; drawn in its style (24px grid, 2px line).
const Football = createLucideIcon('football', [
  ['circle', { cx: '12', cy: '12', r: '10', key: 'c' }],
  ['path', { d: 'm12 7.5 4.3 3.1-1.6 5H9.3l-1.6-5z', key: 'p' }],
  ['path', { d: 'M12 7.5V2M16.3 10.6l5.2-1.7M14.7 15.6l3.2 4.4M9.3 15.6 6.1 20M7.7 10.6 2.5 8.9', key: 'l' }],
])

const Tennis = createLucideIcon('tennis', [
  ['circle', { cx: '12', cy: '12', r: '10', key: 'c' }],
  ['path', { d: 'M5 4.9a9.6 9.6 0 0 1 0 14.2M19 4.9a9.6 9.6 0 0 0 0 14.2', key: 'l' }],
])

const TableTennis = createLucideIcon('table-tennis', [
  ['path', { d: 'M9.5 17.5 4.3 12.3a7 7 0 0 1 9.9-9.9l1.4 1.4a7 7 0 0 1 0 9.9l-3.8 3.8a1.6 1.6 0 0 1-2.3 0Z', key: 'p' }],
  ['path', { d: 'm6.9 14.9-4.3 4.3a1.6 1.6 0 0 0 2.3 2.3l4.3-4.3', key: 'h' }],
  ['circle', { cx: '19', cy: '19', r: '2.5', key: 'b' }],
])

const Basketball = createLucideIcon('basketball', [
  ['circle', { cx: '12', cy: '12', r: '10', key: 'c' }],
  ['path', { d: 'M2 12h20M12 2v20M5.2 4.7a10.4 10.4 0 0 1 0 14.6M18.8 4.7a10.4 10.4 0 0 0 0 14.6', key: 'x' }],
])

const ICONS: Record<string, typeof Trophy> = {
  football: Football,
  tennis: Tennis,
  'table-tennis': TableTennis,
  volleyball: Volleyball,
  basketball: Basketball,
}

/** Line icon for a sport id from data.ts. */
export function SportIcon({ sport, size = 20, className }: { sport: string; size?: number; className?: string }) {
  const Icon = ICONS[sport] ?? Trophy
  return <Icon aria-hidden="true" size={size} className={className} />
}
