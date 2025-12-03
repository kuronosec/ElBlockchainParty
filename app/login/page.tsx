"use client"

import { useState } from "react"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { useRouter } from "next/navigation"

export default function LoginPage() {
  const [email, setEmail] = useState("")
  const [code, setCode] = useState("")
  const [step, setStep] = useState<"email" | "code">("email")
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const router = useRouter()

  // STEP 1 — Request OTP
  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setLoading(true)

    const supabase = createClient()

    const { error } = await supabase.auth.signInWithOtp({
      email,
      options: { shouldCreateUser: true }, // create automatically
    })

    if (error) {
      setError("No se pudo enviar el código. Intenta de nuevo.")
      setLoading(false)
      return
    }

    setStep("code")
    setLoading(false)
  }

  // STEP 2 — Verify OTP
  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setLoading(true)

    const supabase = createClient()

    const { error } = await supabase.auth.verifyOtp({
      email,
      token: code,
      type: "email", // IMPORTANT: must be "email"
    })

    if (error) {
      setError("Código incorrecto o expirado.")
      setLoading(false)
      return
    }

    // Success → redirect home
    router.push("/")
    router.refresh()
  }

  return (
    <div className="container mx-auto px-6 py-20 max-w-md">
      <h1 className="text-2xl font-bold text-center mb-6">
        Iniciar sesión
      </h1>

      {step === "email" && (
        <form onSubmit={handleSendOtp} className="space-y-4">
          <Input
            type="email"
            placeholder="Tu correo"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          {error && <p className="text-red-500 text-sm">{error}</p>}

          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? "Enviando..." : "Enviar código"}
          </Button>
        </form>
      )}

      {step === "code" && (
        <form onSubmit={handleVerifyOtp} className="space-y-4">
          <p className="text-sm text-muted-foreground">
            Te enviamos un código a <strong>{email}</strong>
          </p>

          <Input
            type="text"
            placeholder="Código de 8 dígitos"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            maxLength={8}
            required
          />

          {error && <p className="text-red-500 text-sm">{error}</p>}

          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? "Verificando..." : "Verificar código"}
          </Button>

          <Button
            type="button"
            variant="outline"
            className="w-full"
            onClick={() => setStep("email")}
          >
            Cambiar correo
          </Button>
        </form>
      )}
    </div>
  )
}
