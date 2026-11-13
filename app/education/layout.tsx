import type { ReactNode } from 'react'

// --font-script and --font-hebrew are declared once by app/layout.tsx (on
// <body>, from app/fonts.ts) and inherit into every education route. Declaring
// the same two families here again used to trigger a second, independent Google
// Fonts fetch at build time; the wrapper stays so the DOM is unchanged.
export default function EducationLayout({ children }: { children: ReactNode }) {
  return <div>{children}</div>
}
