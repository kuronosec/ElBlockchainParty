"use client"

import { Button } from "@/components/ui/button"
import type { Language } from "@/lib/translations"

interface LanguageToggleProps {
  currentLang: Language
  onLanguageChange: (lang: Language) => void
}

export function LanguageToggle({ currentLang, onLanguageChange }: LanguageToggleProps) {
  return (
    <div className="flex items-center gap-2 rounded-full border border-border bg-background p-1">
      <Button
        variant={currentLang === "es" ? "default" : "ghost"}
        size="sm"
        onClick={() => onLanguageChange("es")}
        className="rounded-full px-4 h-8 text-sm"
      >
        ES
      </Button>
      <Button
        variant={currentLang === "en" ? "default" : "ghost"}
        size="sm"
        onClick={() => onLanguageChange("en")}
        className="rounded-full px-4 h-8 text-sm"
      >
        EN
      </Button>
    </div>
  )
}
