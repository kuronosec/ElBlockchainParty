"use client"

import { useState } from "react"
import { LanguageToggle } from "@/components/language-toggle"
import { SignupForm } from "@/components/signup-form"
import { type Language, getTranslations } from "@/lib/translations"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { ArrowRight, Search, Users, Zap, Vote, Heart } from "lucide-react"

export default function HomePage() {
  const [lang, setLang] = useState<Language>("es")
  const t = getTranslations(lang)

  const scrollToForm = () => {
    document.getElementById("signup-form")?.scrollIntoView({ behavior: "smooth" })
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Navigation */}
      <nav className="sticky top-0 z-50 border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-lg bg-gradient-to-br from-blue-600 to-cyan-500 flex items-center justify-center">
                <Vote className="h-6 w-6 text-white" />
              </div>
              <span className="font-bold text-xl">El Blockchain Party</span>
            </div>
            <LanguageToggle currentLang={lang} onLanguageChange={setLang} />
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="container mx-auto px-6 py-20 md:py-32">
        <div className="max-w-4xl mx-auto text-center space-y-8">
          <h1 className="text-4xl md:text-6xl font-bold tracking-tight text-balance">{t.heroTitle}</h1>
          <p className="text-xl md:text-2xl text-muted-foreground font-medium">{t.heroSubtitle}</p>
          <p className="text-lg text-muted-foreground max-w-3xl mx-auto text-pretty">{t.heroDescription}</p>
          <Button size="lg" onClick={scrollToForm} className="gap-2">
            {t.heroCTA}
            <ArrowRight className="h-5 w-5" />
          </Button>
        </div>
      </section>

      {/* Mission Section */}
      <section className="border-y border-border bg-muted/30">
        <div className="container mx-auto px-6 py-20">
          <div className="max-w-4xl mx-auto">
            <h2 className="text-3xl md:text-4xl font-bold text-center mb-4">{t.missionTitle}</h2>
            <p className="text-xl text-muted-foreground text-center mb-12">{t.missionDescription}</p>
            <div className="grid md:grid-cols-2 gap-6">
              {[t.mission1, t.mission2, t.mission3, t.mission4, t.mission5].map((mission, i) => (
                <div key={i} className="flex items-start gap-3 p-4 rounded-lg bg-background border border-border">
                  <div className="h-2 w-2 rounded-full bg-blue-600 mt-2 flex-shrink-0" />
                  <p className="text-lg">{mission}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Why We Exist */}
      <section className="container mx-auto px-6 py-20">
        <div className="max-w-3xl mx-auto space-y-8">
          <h2 className="text-3xl md:text-4xl font-bold text-center">{t.whyTitle}</h2>
          <Card className="border-2">
            <CardContent className="pt-6 space-y-4">
              <p className="text-lg text-muted-foreground">{t.whyProblem}</p>
              <p className="text-lg font-medium">{t.whySolution}</p>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Governance Toolset */}
      <section className="border-y border-border bg-muted/30">
        <div className="container mx-auto px-6 py-20">
          <div className="max-w-5xl mx-auto space-y-12">
            <div className="text-center space-y-4">
              <h2 className="text-3xl md:text-4xl font-bold">{t.toolsetTitle}</h2>
              <p className="text-lg text-muted-foreground max-w-3xl mx-auto">{t.toolsetDescription}</p>
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              <Card className="border-blue-200 dark:border-blue-900">
                <CardHeader>
                  <div className="h-12 w-12 rounded-lg bg-blue-100 dark:bg-blue-950 flex items-center justify-center mb-4">
                    <Search className="h-6 w-6 text-blue-600 dark:text-blue-400" />
                  </div>
                  <CardTitle className="text-blue-600 dark:text-blue-400">{t.toolsetTransparency}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground">{t.toolsetTransparencyDesc}</p>
                </CardContent>
              </Card>

              <Card className="border-green-200 dark:border-green-900">
                <CardHeader>
                  <div className="h-12 w-12 rounded-lg bg-green-100 dark:bg-green-950 flex items-center justify-center mb-4">
                    <Users className="h-6 w-6 text-green-600 dark:text-green-400" />
                  </div>
                  <CardTitle className="text-green-600 dark:text-green-400">{t.toolsetParticipation}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground">{t.toolsetParticipationDesc}</p>
                </CardContent>
              </Card>

              <Card className="border-orange-200 dark:border-orange-900">
                <CardHeader>
                  <div className="h-12 w-12 rounded-lg bg-orange-100 dark:bg-orange-950 flex items-center justify-center mb-4">
                    <Zap className="h-6 w-6 text-orange-600 dark:text-orange-400" />
                  </div>
                  <CardTitle className="text-orange-600 dark:text-orange-400">{t.toolsetAutomation}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground">{t.toolsetAutomationDesc}</p>
                </CardContent>
              </Card>

              <Card className="border-purple-200 dark:border-purple-900">
                <CardHeader>
                  <div className="h-12 w-12 rounded-lg bg-purple-100 dark:bg-purple-950 flex items-center justify-center mb-4">
                    <Vote className="h-6 w-6 text-purple-600 dark:text-purple-400" />
                  </div>
                  <CardTitle className="text-purple-600 dark:text-purple-400">{t.toolsetElections}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground">{t.toolsetElectionsDesc}</p>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </section>

      {/* Road to 2030 */}
      <section className="container mx-auto px-6 py-20">
        <div className="max-w-4xl mx-auto space-y-12">
          <h2 className="text-3xl md:text-4xl font-bold text-center">{t.roadTitle}</h2>

          <div className="relative">
            {/* Timeline line */}
            <div className="absolute left-8 top-0 bottom-0 w-0.5 bg-border hidden md:block" />

            <div className="space-y-8">
              {[
                { year: "2024–2025", text: t.road2024 },
                { year: "2026–2027", text: t.road2026 },
                { year: "2028–2029", text: t.road2028 },
                { year: "2030", text: t.road2030 },
              ].map((item, i) => (
                <div key={i} className="flex gap-6 items-start">
                  <div className="h-16 w-16 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-bold text-sm flex-shrink-0">
                    {item.year.split("–")[0]}
                  </div>
                  <div className="flex-1 pt-4">
                    <p className="text-lg font-medium">{item.text}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Signup Form */}
      <section id="signup-form" className="border-y border-border bg-muted/30">
        <div className="container mx-auto px-6 py-20">
          <div className="max-w-2xl mx-auto">
            <Card>
              <CardHeader className="text-center">
                <CardTitle className="text-3xl">{t.formTitle}</CardTitle>
                <CardDescription className="text-base">{t.formDescription}</CardDescription>
              </CardHeader>
              <CardContent>
                <SignupForm lang={lang} />
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Closing Statement */}
      <section className="container mx-auto px-6 py-20">
        <div className="max-w-4xl mx-auto text-center space-y-6">
          <h2 className="text-3xl md:text-4xl font-bold text-balance">{t.closingTitle}</h2>
          <p className="text-lg text-muted-foreground text-pretty">{t.closingDescription}</p>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border">
        <div className="container mx-auto px-6 py-8">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4 text-sm text-muted-foreground">
            <p>
              {t.footerBuilt} <Heart className="inline h-4 w-4 text-red-500" /> {t.footerBy}
            </p>
            <p>© 2025 El Blockchain Party</p>
          </div>
        </div>
      </footer>
    </div>
  )
}
