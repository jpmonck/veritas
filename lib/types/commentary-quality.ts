export interface CommentaryQualityScores {
  doctrinalAccuracy: number
  historicalDepth: number
  pastoralUtility: number
  clarity: number
}

export interface CommentaryQualityReport {
  scores: CommentaryQualityScores
  summary: string
  risks: string[]
  actionItems: string[]
}

