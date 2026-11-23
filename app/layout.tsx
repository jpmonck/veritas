import type React from "react"
import type { Metadata } from "next"
import { Geist, Geist_Mono, Cormorant } from "next/font/google"
import { Analytics } from "@vercel/analytics/next"
import { Navigation } from "@/components/navigation"
import { I18nProvider } from "@/components/i18n-provider"
import { TrustFooter } from "@/components/trust-footer"
import { ErrorTrackingProvider } from "@/components/error-tracking-provider"
import { AuthProvider } from "@/contexts/auth-context"
import { getServerPreferredUiLanguage } from "@/lib/preferences/get-ui-language"
import { metadataBaseUrl } from "@/lib/site"
import { notoSerifHebrew, notoSerifScript } from "./fonts"
import "./globals.css"

const _geist = Geist({ subsets: ["latin"] })
const _geistMono = Geist_Mono({ subsets: ["latin"] })
const _cormorant = Cormorant({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-serif",
})

// Noto Serif and Noto Serif Hebrew are self-hosted by ./fonts.ts. They used to be
// declared here *and* again in app/education/layout.tsx, which meant two
// independent Google Fonts fetches per build (and two chances to hit the
// Turbopack URL bug). The reader renders original-language runs (and Radix
// tooltips, which portal outside any page wrapper), so the variables have to
// live on <body> to reach every one.

export const metadata: Metadata = {
  // Absolute URLs for canonical links and Open Graph cards are built from this,
  // so pages can use root-relative paths like `/for-pastors`.
  metadataBase: metadataBaseUrl(),
  title: "Veritas ex omnia - Theological Research",
  description: "Open source tools for reading Scripture, for the glory of God.",
  openGraph: {
    title: "Veritas ex omnia - Theological Research",
    description: "Open source tools for reading Scripture, for the glory of God.",
    type: "website",
  },
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  const initialLocale = await getServerPreferredUiLanguage()

  return (
    <html lang={initialLocale}>
      <body className={`font-sans antialiased ${_cormorant.variable} ${notoSerifScript.variable} ${notoSerifHebrew.variable}`}>
        <ErrorTrackingProvider>
          <AuthProvider>
            <I18nProvider initialLocale={initialLocale}>
              <Navigation />
              <div className="pt-16 min-h-screen flex flex-col">
                <main id="main-content" tabIndex={-1} className="flex-1">
                  {children}
                </main>
                <TrustFooter />
              </div>
              <Analytics />
            </I18nProvider>
          </AuthProvider>
        </ErrorTrackingProvider>
      </body>
    </html>
  )
}
