/** The same columns, order and hints in every standings table, for admins and users. */
const COLUMNS = [
  { key: 'played', label: 'O', hint: 'Oyun sayı' },
  { key: 'won', label: 'Q', hint: 'Qələbə' },
  { key: 'drawn', label: 'H', hint: 'Heç-heçə' },
  { key: 'lost', label: 'M', hint: 'Məğlubiyyət' },
  { key: 'goalsFor', label: 'V', hint: 'Vurulan qollar' },
  { key: 'goalsAgainst', label: 'B', hint: 'Buraxılan qollar' },
  { key: 'diff', label: 'TF', hint: 'Top fərqi' },
  { key: 'points', label: 'X', hint: 'Xal' },
] as const

type ColumnKey = (typeof COLUMNS)[number]['key']
type CompactKey = 'played' | 'diff' | 'points'
export type StandingNumbers = Record<CompactKey, number> & Partial<Record<ColumnKey, number>>

/** These three always fit; the rest need a wider screen. */
const COMPACT: ColumnKey[] = ['played', 'diff', 'points']

const visibility = (key: ColumnKey) => (COMPACT.includes(key) ? '' : 'hidden sm:table-cell')
const columnsFor = (compact: boolean) => COLUMNS.filter((column) => !compact || COMPACT.includes(column.key))

/** Header cells from "O" to "X". `compact` keeps only O, TF and X at every width. */
export function StandingsHeadCells({ compact = false }: { compact?: boolean }) {
  return columnsFor(compact).map(({ key, label, hint }) => (
    <th key={key} className={`num ${visibility(key)} ${key === 'points' ? 'max-md:pr-4 max-sm:pr-3' : ''}`} aria-label={hint}>
      <span className="hint" data-hint={hint}>
        {label}
      </span>
    </th>
  ))
}

export function StandingsCells({ row, compact = false }: { row: StandingNumbers; compact?: boolean }) {
  return columnsFor(compact).map(({ key }) => {
    const value = row[key] ?? 0
    if (key === 'points') {
      return (
        <td key={key} className="num text-base font-bold max-md:pr-4 max-sm:pr-3 text-primary">
          {value}
        </td>
      )
    }
    if (key === 'diff') {
      return (
        <td
          key={key}
          className={`num font-semibold ${value > 0 ? 'text-success' : value < 0 ? 'text-danger' : 'text-tertiary'}`}
        >
          {value > 0 ? `+${value}` : value}
        </td>
      )
    }
    return (
      <td key={key} className={`num text-secondary ${visibility(key)}`}>
        {value}
      </td>
    )
  })
}

export function RankMark({ rank, qualifies }: { rank: number; qualifies: boolean }) {
  return (
    <span
      className={`inline-flex h-6 w-6 items-center justify-center rounded-sm text-xs font-bold ${
        qualifies ? 'bg-brand text-on-brand' : 'bg-surface-2 text-secondary'
      }`}
    >
      {rank}
    </span>
  )
}
