"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Textarea } from "@/components/ui/textarea"
import { createClient } from "@/lib/supabase/client"
import { type Language, getTranslations } from "@/lib/translations"
import { CheckCircle2, AlertCircle } from "lucide-react"

interface SignupFormProps {
  lang: Language
}

export function SignupForm({ lang }: SignupFormProps) {
  const t = getTranslations(lang)
  const [email, setEmail] = useState("")
  const [isCostaRican, setIsCostaRican] = useState<"yes" | "no">("yes")
  const [volunteer, setVolunteer] = useState<"yes" | "no" | "maybe">("maybe")
  const [areaOfInterest, setAreaOfInterest] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [status, setStatus] = useState<"idle" | "success" | "error" | "duplicate">("idle")

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setStatus("idle")

    try {
      const supabase = createClient()

      const { error } = await supabase.from("signups").insert({
        email: email.toLowerCase().trim(),
        is_costa_rican: isCostaRican === "yes",
        wants_to_volunteer: volunteer,
        area_of_interest: areaOfInterest.trim() || null,
      })

      if (error) {
        // Check if it's a duplicate email error
        if (error.code === "23505") {
          setStatus("duplicate")
        } else {
          setStatus("error")
        }
        console.error("[v0] Signup error:", error)
      } else {
        setStatus("success")
        // Reset form
        setEmail("")
        setIsCostaRican("yes")
        setVolunteer("maybe")
        setAreaOfInterest("")
      }
    } catch (err) {
      setStatus("error")
      console.error("[v0] Unexpected error:", err)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="space-y-2">
        <Label htmlFor="email">{t.formEmail}</Label>
        <Input
          id="email"
          type="email"
          placeholder={t.formEmailPlaceholder}
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          disabled={isLoading}
        />
      </div>

      <div className="space-y-3">
        <Label>{t.formCostaRican}</Label>
        <RadioGroup
          value={isCostaRican}
          onValueChange={(value) => setIsCostaRican(value as "yes" | "no")}
          disabled={isLoading}
        >
          <div className="flex items-center space-x-2">
            <RadioGroupItem value="yes" id="cr-yes" />
            <Label htmlFor="cr-yes" className="font-normal cursor-pointer">
              {t.formYes}
            </Label>
          </div>
          <div className="flex items-center space-x-2">
            <RadioGroupItem value="no" id="cr-no" />
            <Label htmlFor="cr-no" className="font-normal cursor-pointer">
              {t.formNo}
            </Label>
          </div>
        </RadioGroup>
      </div>

      <div className="space-y-3">
        <Label>{t.formVolunteer}</Label>
        <RadioGroup
          value={volunteer}
          onValueChange={(value) => setVolunteer(value as "yes" | "no" | "maybe")}
          disabled={isLoading}
        >
          <div className="flex items-center space-x-2">
            <RadioGroupItem value="yes" id="vol-yes" />
            <Label htmlFor="vol-yes" className="font-normal cursor-pointer">
              {t.formYes}
            </Label>
          </div>
          <div className="flex items-center space-x-2">
            <RadioGroupItem value="maybe" id="vol-maybe" />
            <Label htmlFor="vol-maybe" className="font-normal cursor-pointer">
              {t.formMaybe}
            </Label>
          </div>
          <div className="flex items-center space-x-2">
            <RadioGroupItem value="no" id="vol-no" />
            <Label htmlFor="vol-no" className="font-normal cursor-pointer">
              {t.formNo}
            </Label>
          </div>
        </RadioGroup>
      </div>

      <div className="space-y-2">
        <Label htmlFor="area">{t.formAreaOfInterest}</Label>
        <Textarea
          id="area"
          placeholder={t.formAreaPlaceholder}
          value={areaOfInterest}
          onChange={(e) => setAreaOfInterest(e.target.value)}
          disabled={isLoading}
          rows={3}
        />
      </div>

      {status === "success" && (
        <div className="flex items-center gap-2 p-4 rounded-lg bg-green-50 dark:bg-green-950 text-green-800 dark:text-green-200 border border-green-200 dark:border-green-800">
          <CheckCircle2 className="h-5 w-5 flex-shrink-0" />
          <p className="text-sm">{t.formSuccess}</p>
        </div>
      )}

      {status === "error" && (
        <div className="flex items-center gap-2 p-4 rounded-lg bg-red-50 dark:bg-red-950 text-red-800 dark:text-red-200 border border-red-200 dark:border-red-800">
          <AlertCircle className="h-5 w-5 flex-shrink-0" />
          <p className="text-sm">{t.formError}</p>
        </div>
      )}

      {status === "duplicate" && (
        <div className="flex items-center gap-2 p-4 rounded-lg bg-amber-50 dark:bg-amber-950 text-amber-800 dark:text-amber-200 border border-amber-200 dark:border-amber-800">
          <AlertCircle className="h-5 w-5 flex-shrink-0" />
          <p className="text-sm">{t.formErrorEmail}</p>
        </div>
      )}

      <Button type="submit" className="w-full" size="lg" disabled={isLoading}>
        {isLoading ? t.formSubmitting : t.formSubmit}
      </Button>
    </form>
  )
}
