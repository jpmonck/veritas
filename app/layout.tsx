import type React from "react"
import type { Metadata } from "next"
import { Geist, Geist_Mono, Cormorant } from "next/font/google"
import { Analytics } from "@vercel/analytics/next"
import "./globals.css"

const _geist = Geist({ subsets: ["latin"] })
const _geistMono = Geist_Mono({ subsets: ["latin"] })
const _cormorant = Cormorant({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-serif",
})

export const metadata: Metadata = {
  title: "Veritas Ex Omnia - Theological Research",
  description: "Uncovering Foundational Truth from Interconnected Sources",
  generator: "v0.app",
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en">
      <body className={`font-sans antialiased ${_cormorant.variable}`}>
        {children}
        <Analytics />
      </body>
    </html>
  )
}
