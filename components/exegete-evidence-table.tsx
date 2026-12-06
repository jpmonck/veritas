/**
 * The Exegete evidence table.
 *
 * This is the answer's structured half. The prose lead and closing are
 * `study_messages.content`; the table is `metadata.exegesis`, stored beside it
 * and rendered here. It never goes into `content`: the prose verifier's 24/16
 * caps are for sentences, and a seventeen-row table would either fail them or
 * force them wider, which is the wrong fix (`docs/research/2026-12-06-exegete-mode.md` §4.3).
 *
 * Every text cell was copied from the turn's read record, not written by the
 * model, and every row here already passed `verifyEvidenceTable`. A row whose
 * text did not match was dropped before this component saw it; it is reported
 * under "Not shown", never rendered as if the verse said it.
 */
import type { StudyExegesisAnnotation } from '@/lib/services/study-conversation'
import type {
  ExegesisCell,
  ExegesisConfidence,
  ExegesisPairing,
  ExegesisPlaceTime,
} from '@/lib/services/exegesis-verification'

const PAIRING_LABEL: Record<ExegesisPairing, string> = {
  quotation: 'Quotation',
  'cross-reference': 'Cross-reference',
  curated: 'Curated',
}

const PAIRING_NOTE: Record<ExegesisPairing, string> = {
  quotation: 'the fulfilment prints the promise’s own words',
  'cross-reference': 'a stored cross-reference joins these passages',
  curated: 'only this checklist joins these passages',
}

const CONFIDENCE_LABEL: Record<ExegesisConfidence, string> = {
  verified: 'Text and words match',
  linked: 'Text and corpus link',
  assembled: 'Text only; pairing curated',
  incomplete: 'Incomplete',
}

const DROP_REASON: Record<string, string> = {
  'invalid-reference': 'not a reference this Bible prints',
  'unread-reference': 'not read from the corpus this turn',
  'missing-text': 'the read text did not match the stored text',
  'evidence-budget': 'past this turn’s evidence budget',
}

function placeTime(cell: ExegesisPlaceTime): string {
  if (!cell.value || cell.provenance === 'none') return 'not stated in the text'
  return cell.value
}

function provenanceNote(cell: ExegesisPlaceTime): string | null {
  if (!cell.value || cell.provenance === 'none') return null
  return cell.provenance === 'event'
    ? 'from the biblical event'
    : 'a later reader’s identification'
}

function ReferenceCell({ cell }: { cell: ExegesisCell | null }) {
  if (!cell) {
    return <span className="text-muted-foreground">—</span>
  }
  return (
    <div className="space-y-1">
      <p className="font-medium">{cell.reference}</p>
      <p className="text-sm leading-relaxed">{cell.text}</p>
      <p className="text-xs text-muted-foreground">
        {cell.source}
        {cell.mixedVersion ? ', more than one edition in this range' : ''}
      </p>
    </div>
  )
}

export function ExegeteEvidenceTable({ annotation }: { annotation: StudyExegesisAnnotation }) {
  const { rows, dropped, repaired, verification, depth } = annotation
  const storage = annotation.storage

  return (
    <section
      data-exegesis-table={verification.status}
      className="mt-3 space-y-2 rounded-lg border border-border/60 px-4 py-3"
      aria-labelledby="exegesis-heading"
    >
      <div className="space-y-1">
        <h3 id="exegesis-heading" className="text-sm font-medium">
          Evidence table
        </h3>
        <p className="text-xs text-muted-foreground">
          {rows.length} {rows.length === 1 ? 'row' : 'rows'} · {depth} ·{' '}
          {verification.status === 'verified'
            ? 'every row was checked against the text read for this turn'
            : [
                `${verification.dropped.length} not shown`,
                `${verification.repaired.length} adjusted`,
              ].join(', ')}
        </p>
      </div>

      {storage?.fallback && (
        <p role="status" className="text-xs text-muted-foreground">
          This conversation is filed under General until the exegete mode migration is applied. The
          answer itself is the evidence table below.
        </p>
      )}

      {rows.length > 0 && (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[42rem] border-collapse text-left text-sm">
            <caption className="sr-only">
              Qualifications, the passages that state them, the passages that take them up, and the
              place and time each row’s arrangement gives them.
            </caption>
            <thead>
              <tr className="border-b border-border/60 text-xs uppercase tracking-wide text-muted-foreground">
                <th scope="col" className="py-2 pr-3">
                  Qualification
                </th>
                <th scope="col" className="py-2 pr-3">
                  Promise
                </th>
                <th scope="col" className="py-2 pr-3">
                  Fulfilment
                </th>
                <th scope="col" className="py-2 pr-3">
                  Pairing
                </th>
                <th scope="col" className="py-2 pr-3">
                  Place
                </th>
                <th scope="col" className="py-2">
                  Time
                </th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={`${row.qualification}-${row.promise?.reference ?? ''}-${row.fulfilment?.reference ?? ''}`} className="border-b border-border/40 align-top">
                  <th scope="row" className="py-3 pr-3 text-left font-medium">
                    {row.qualification}
                    <span className="mt-1 block text-xs font-normal text-muted-foreground">
                      {CONFIDENCE_LABEL[row.confidence]}
                    </span>
                  </th>
                  <td className="py-3 pr-3">
                    <ReferenceCell cell={row.promise} />
                  </td>
                  <td className="py-3 pr-3">
                    <ReferenceCell cell={row.fulfilment} />
                  </td>
                  <td className="py-3 pr-3">
                    <span className="block font-medium">{PAIRING_LABEL[row.pairing]}</span>
                    <span className="mt-1 block text-xs text-muted-foreground">
                      {PAIRING_NOTE[row.pairing]}
                    </span>
                  </td>
                  <td className="py-3 pr-3">
                    <span className="block">{placeTime(row.place)}</span>
                    {provenanceNote(row.place) && (
                      <span className="mt-1 block text-xs text-muted-foreground">
                        {provenanceNote(row.place)}
                      </span>
                    )}
                  </td>
                  <td className="py-3">
                    <span className="block">{placeTime(row.time)}</span>
                    {provenanceNote(row.time) && (
                      <span className="mt-1 block text-xs text-muted-foreground">
                        {provenanceNote(row.time)}
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {dropped.length > 0 && (
        <details className="text-xs">
          <summary className="cursor-pointer text-muted-foreground">
            Not shown ({dropped.length})
          </summary>
          <ul className="mt-2 space-y-1">
            {dropped.map((row, index) => (
              <li key={`${row.qualification}-${row.reference ?? ''}-${index}`}>
                <span className="font-medium">{row.qualification}</span>
                {row.reference ? ` (${row.reference})` : ''} —{' '}
                {DROP_REASON[row.reason] ?? row.reason}
              </li>
            ))}
          </ul>
        </details>
      )}

      {repaired.length > 0 && (
        <details className="text-xs">
          <summary className="cursor-pointer text-muted-foreground">
            Adjusted by the check ({repaired.length})
          </summary>
          <ul className="mt-2 space-y-1">
            {repaired.map((repair, index) => (
              <li key={`${repair.qualification}-${repair.field}-${index}`}>
                <span className="font-medium">{repair.qualification}</span>: {repair.field} set from{' '}
                {repair.from ?? 'nothing'} to {repair.to ?? 'not stated'}.
              </li>
            ))}
          </ul>
        </details>
      )}
    </section>
  )
}
