export const STUDY_VERSIONS = [
  'AIV',
  'NLT',
  'NIV',
  'NRSVue',
  'ESV',
  'NASB',
  'CSB',
  'KJV',
  'WEB',
  'VUL',
] as const

export type StudyVersion = (typeof STUDY_VERSIONS)[number]

export const LICENSED_VERSIONS = ['NLT', 'NIV', 'NRSVue'] as const
export type LicensedVersion = (typeof LICENSED_VERSIONS)[number]

export function isLicensedVersion(version: string): version is LicensedVersion {
  return (LICENSED_VERSIONS as readonly string[]).includes(version)
}
