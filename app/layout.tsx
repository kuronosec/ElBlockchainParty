import type React from "react"
import type { Metadata } from "next"
import { Geist, Geist_Mono } from "next/font/google"
import { Analytics } from "@vercel/analytics/next"
import "./globals.css"
import { LanguageProvider } from "@/lib/language-context"


const _geist = Geist({ subsets: ["latin"] })
const _geistMono = Geist_Mono({ subsets: ["latin"] })

// <CHANGE> Updated metadata for El Blockchain Party with bilingual SEO
export const metadata: Metadata = {
  title: "El Blockchain Party | Movimiento Político-Tecnológico de Costa Rica",
  description:
    "El primer movimiento político-tecnológico de Costa Rica. Transparencia, automatización y gobernanza digital para modernizar el gobierno. Costa Rica's first tech-first political movement.",
  generator: "v0.app",
  keywords: [
    "Costa Rica",
    "blockchain",
    "política",
    "gobierno digital",
    "transparencia",
    "automatización",
    "political movement",
    "digital governance",
  ],
  openGraph: {
    title: "El Blockchain Party | Costa Rica's Tech-First Political Movement",
    description: "Rediseñando cómo funciona el gobierno costarricense usando principios modernos de software.",
    type: "website",
    locale: "es_CR",
    alternateLocale: "en_US",
  },
  icons: {
    icon: [
      {
        url: "/icon-light-32x32.png",
        media: "(prefers-color-scheme: light)",
      },
      {
        url: "/icon-dark-32x32.png",
        media: "(prefers-color-scheme: dark)",
      },
      {
        url: "/icon.svg",
        type: "image/svg+xml",
      },
    ],
    apple: "/apple-icon.png",
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="es">
      <body className={`font-sans antialiased`}>
        <LanguageProvider>
        {children}
        </LanguageProvider>
        <Analytics />
      </body>
    </html>
  )
}
