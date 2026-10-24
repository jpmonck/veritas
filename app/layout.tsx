import type React from "react"
import type { Metadata } from "next"
import { Geist, Geist_Mono, Cormorant, Noto_Serif, Noto_Serif_Hebrew } from "next/font/google"
import { Analytics } from "@vercel/analytics/next"
import { Navigation } from "@/components/navigation"
import { I18nProvider } from "@/components/i18n-provider"
import { TrustFooter } from "@/components/trust-footer"
import { ErrorTrackingProvider } from "@/components/error-tracking-provider"
import { AuthProvider } from "@/contexts/auth-context"
import { getServerPreferredUiLanguage } from "@/lib/preferences/get-ui-language"
import "./globals.css"

const _geist = Geist({ subsets: ["latin"] })
const _geistMono = Geist_Mono({ subsets: ["latin"] })
const _cormorant = Cormorant({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-serif",
})

// Same families and options as app/education/layout.tsx. The reader renders
// original-language runs (and Radix tooltips, which portal outside any page
// wrapper), so the variables have to live on <body> to reach every one.
const _script = Noto_Serif({
  subsets: ["latin", "latin-ext", "greek"],
  weight: ["400", "600"],
  variable: "--font-script",
  display: "swap",
})
const _hebrew = Noto_Serif_Hebrew({
  subsets: ["hebrew", "latin"],
  weight: ["400", "600"],
  variable: "--font-hebrew",
  display: "swap",
})

export const metadata: Metadata = {
  title: "Veritas ex omnia - Theological Research",
  description: "Open source tools for reading Scripture, for the glory of God.",
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  const initialLocale = await getServerPreferredUiLanguage()

  return (
    <html lang={initialLocale}>
      <body className={`font-sans antialiased ${_cormorant.variable} ${_script.variable} ${_hebrew.variable}`}>
        <ErrorTrackingProvider>
          <AuthProvider>
            <I18nProvider initialLocale={initialLocale}>
              <Navigation />
              <div className="pt-16 min-h-screen flex flex-col">
                <main className="flex-1">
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
