"use client"

import Link from "next/link"
import { useLanguage } from "@/lib/language-context"
import { getTranslations } from "@/lib/translations"
import LoginButton from "@/components/login-button"
import { LanguageToggle } from "@/components/language-toggle"

export default function Navbar({ showLanguageToggle = false }: { showLanguageToggle?: boolean }) {
  const { lang, setLang } = useLanguage()
  const t = getTranslations(lang)

  return (
    <nav className="sticky top-0 z-50 border-b border-border bg-background/95 backdrop-blur">
      <div className="max-w-8xl mx-auto px-6 py-4">
        <div className="flex items-center justify-between">
          
          <Link href="/" className="font-bold text-xl">
            El Blockchain Party
          </Link>

          <div className="flex items-center gap-4">
            {showLanguageToggle && (
              <LanguageToggle currentLang={lang} onLanguageChange={setLang} />
            )}
            <LoginButton />
          </div>
        </div>
      </div>
    </nav>
  )
}
