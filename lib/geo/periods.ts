/**
 * The map's period vocabulary, shared by the dropdown and the event popups so
 * a popup cannot drift from the label the reader selected.
 */

export interface BiblicalPeriodOption {
  value: string
  label: string
}

export const BIBLICAL_PERIODS: readonly BiblicalPeriodOption[] = [
  { value: 'all', label: 'All Periods' },
  { value: 'patriarchal', label: 'Patriarchal Period (~2000-1400 BC)' },
  { value: 'exodus', label: 'Exodus & Conquest (~1400-1200 BC)' },
  { value: 'judges', label: 'Period of Judges (~1200-1050 BC)' },
  { value: 'united_kingdom', label: 'United Kingdom (~1050-930 BC)' },
  { value: 'divided_kingdom', label: 'Divided Kingdom (~930-586 BC)' },
  { value: 'exile', label: 'Babylonian Exile (~586-538 BC)' },
  { value: 'post_exilic', label: 'Post-Exilic Period (~538-400 BC)' },
  { value: 'intertestamental', label: 'Intertestamental Period (~400 BC - AD 1)' },
  { value: 'nt', label: 'New Testament Period (~AD 1-100)' },
]

export const PERIOD_LABELS: Readonly<Record<string, string>> = Object.fromEntries(
  BIBLICAL_PERIODS.filter((period) => period.value !== 'all').map((period) => [
    period.value,
    period.label,
  ]),
)

/**
 * Human-readable period for a stored value. Unknown values fall back to the
 * raw value rather than disappearing, so a new period still renders.
 */
export function periodLabel(value: string | null | undefined): string | null {
  if (!value) return null
  return PERIOD_LABELS[value] ?? value
}
