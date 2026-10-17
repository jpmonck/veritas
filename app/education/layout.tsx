import type { ReactNode } from 'react'
import { Noto_Serif, Noto_Serif_Hebrew } from 'next/font/google'

const script = Noto_Serif({
  subsets: ['latin', 'latin-ext', 'greek'],
  weight: ['400', '600'],
  variable: '--font-script',
  display: 'swap',
})

const hebrew = Noto_Serif_Hebrew({
  subsets: ['hebrew', 'latin'],
  weight: ['400', '600'],
  variable: '--font-hebrew',
  display: 'swap',
})

export default function EducationLayout({ children }: { children: ReactNode }) {
  return <div className={`${script.variable} ${hebrew.variable}`}>{children}</div>
}
