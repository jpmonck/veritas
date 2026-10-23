import { wordCrossReferenceService } from './word-cross-references'
import { BibleDataService } from './bible-data-service'
import { isUsableVerse } from '@/lib/bible/verse-text'

const bibleDataService = new BibleDataService()

export class EnhancedBibleService {
  async getPassageWithWordStudies(passage: string) {
    try {
      const basicData = await bibleDataService.getVerse(passage)
      if (!isUsableVerse(basicData)) {
        return { wordStudies: [], semanticAnalysis: [] }
      }

      // Extract words for study
      const studyWords = this.extractSignificantWords(basicData.text)
      const wordStudies = await Promise.all(
        studyWords.map((word) => wordCrossReferenceService.findReferencesByWord(word))
      )

      return {
        ...basicData,
        wordStudies: wordStudies.flat().slice(0, 10), // Limit to top 10
        semanticAnalysis: await this.analyzeSemanticThemes(basicData.text),
      }
    } catch (error) {
      console.error('Enhanced word studies failed:', error)
      return { wordStudies: [], semanticAnalysis: [] }
    }
  }

  async getCrossReferencesWithSemantics(passage: string) {
    try {
      const basicRefs = await bibleDataService.findComprehensiveCrossReferences(passage)
      const enhancedRefs = await Promise.all(
        basicRefs.slice(0, 20).map(async (ref: any) => {
          const wordAnalysis = await this.analyzeWordConnections(ref.reference || ref.passage)
          return {
            ...ref,
            semanticSimilarity: this.calculateSemanticSimilarity(passage, ref.reference || ref.passage),
            wordConnections: wordAnalysis,
            thematicLinks: await this.findThematicLinks(ref.reference || ref.passage),
          }
        })
      )

      return enhancedRefs.sort((a: any, b: any) => (b.semanticSimilarity || 0) - (a.semanticSimilarity || 0))
    } catch (error) {
      console.error('Enhanced cross-references failed:', error)
      return []
    }
  }

  private extractSignificantWords(text: string): string[] {
    // Significant theological terms to look for
    const significantTerms = [
      'grace',
      'faith',
      'love',
      'word',
      'lord',
      'spirit',
      'christ',
      'god',
      'salvation',
      'save',
      'mercy',
      'righteous',
      'covenant',
    ]
    const textLower = text.toLowerCase()
    return significantTerms.filter((term) => textLower.includes(term))
  }

  private async analyzeSemanticThemes(text: string) {
    const themes: Array<{ theme: string; strength: number; references: string[] }> = []

    if (text.includes('grace') || text.includes('χάρις')) {
      themes.push({ theme: 'grace', strength: 0.9, references: ['G5485'] })
    }

    if (text.includes('faith') || text.includes('πίστις')) {
      themes.push({ theme: 'faith', strength: 0.85, references: ['G4102'] })
    }

    if (text.includes('word') || text.includes('λόγος')) {
      themes.push({ theme: 'logos', strength: 0.8, references: ['G3056'] })
    }

    if (text.includes('love') || text.includes('ἀγάπη')) {
      themes.push({ theme: 'love', strength: 0.85, references: ['G0026'] })
    }

    if (text.includes('save') || text.includes('salvation') || text.includes('σώζω')) {
      themes.push({ theme: 'salvation', strength: 0.88, references: ['G4982'] })
    }

    return themes
  }

  private calculateSemanticSimilarity(passageA: string, passageB: string): number {
    // Simplified similarity calculation
    const sharedTerms = this.findSharedTheologicalTerms(passageA, passageB)
    return Math.min(sharedTerms.length / 5, 1) // Normalize to 0-1
  }

  private findSharedTheologicalTerms(passageA: string, passageB: string): string[] {
    const termsA = this.extractSignificantWords(passageA)
    const termsB = this.extractSignificantWords(passageB)
    return termsA.filter((term) => termsB.includes(term))
  }

  private async analyzeWordConnections(passage: string) {
    try {
      const words = this.extractSignificantWords(passage)
      const connections = await Promise.all(
        words.map((word) => wordCrossReferenceService.findReferencesByWord(word))
      )

      return connections.flat().slice(0, 5) // Limit results
    } catch (error) {
      return []
    }
  }

  private async findThematicLinks(passage: string) {
    try {
      const themes = await this.analyzeSemanticThemes(passage)
      const links: Array<{ theme: string; relatedPassages: string[]; strength: number }> = []

      for (const theme of themes) {
        const relatedWords = await wordCrossReferenceService.searchBySemanticDomain(theme.theme)
        links.push({
          theme: theme.theme,
          relatedPassages: relatedWords
            .slice(0, 3)
            .map((w) => w.passages[0]?.passage)
            .filter(Boolean) as string[],
          strength: theme.strength,
        })
      }

      return links
    } catch (error) {
      return []
    }
  }
}

export const enhancedBibleService = new EnhancedBibleService()

