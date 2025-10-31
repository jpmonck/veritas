/**
 * Language-specific styling utilities
 */

export type LanguageType = 'greek' | 'hebrew' | 'aramaic'

export interface LanguageStyles {
  text: string
  bg: string
  border: string
  icon: string
  font: string
}

export const languageStyles: Record<LanguageType, LanguageStyles> = {
  greek: {
    text: 'text-blue-700 dark:text-blue-300',
    bg: 'bg-blue-50 dark:bg-blue-950/20',
    border: 'border-blue-200 dark:border-blue-800',
    icon: 'α',
    font: 'font-sans', // Could use Greek font
  },
  hebrew: {
    text: 'text-orange-700 dark:text-orange-300',
    bg: 'bg-orange-50 dark:bg-orange-950/20',
    border: 'border-orange-200 dark:border-orange-800',
    icon: 'ש',
    font: 'font-sans', // Could use Hebrew font
  },
  aramaic: {
    text: 'text-purple-700 dark:text-purple-300',
    bg: 'bg-purple-50 dark:bg-purple-950/20',
    border: 'border-purple-200 dark:border-purple-800',
    icon: 'א',
    font: 'font-sans', // Could use Aramaic font
  },
}

export function getLanguageStyles(language: LanguageType): LanguageStyles {
  return languageStyles[language] || languageStyles.greek
}

export function getLanguageName(language: LanguageType): string {
  const names: Record<LanguageType, string> = {
    greek: 'Greek',
    hebrew: 'Hebrew',
    aramaic: 'Aramaic',
  }
  return names[language] || 'Greek'
}

