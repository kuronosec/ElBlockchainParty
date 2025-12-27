"use client"

import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"

type FlowState = {
  verificationLink?: string
  confirmUrl?: string
  checkUrl?: string
  state?: string
  redirect?: string
}

export default function ZikuaniLoginPage() {
  const [email, setEmail] = useState("")
  const [flow, setFlow] = useState<FlowState | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [status, setStatus] = useState<string | null>(null)

  const startLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setLoading(true)
    setFlow(null)

    try {
      const resp = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ user: email, country: "CRI" }),
      })

      const data = await resp.json()

      if (!resp.ok) {
        setError(data?.error || "No pudimos iniciar sesion.")
        setLoading(false)
        return
      }

      if (data.redirect) {
        window.location.href = data.redirect
        return
      }

      setFlow(data)
      setStatus(null)
    } catch (err) {
      console.error(err)
      setError("Algo salio mal. Intenta de nuevo.")
    } finally {
      setLoading(false)
    }
  }

  const handleConfirm = () => {
    if (flow?.confirmUrl) {
      window.location.href = flow.confirmUrl
    }
  }

  useEffect(() => {
    if (!flow?.checkUrl || !flow?.confirmUrl) {
      return
    }

    let cancelled = false
    setStatus("Esperando verificacion...")

    const checkStatus = async () => {
      try {
        const resp = await fetch(flow.checkUrl)
        if (!resp.ok) {
          return
        }
        const data = await resp.json()
        if (data?.status === "verified") {
          if (!cancelled) {
            window.location.href = flow.confirmUrl as string
          }
          return
        }
        if (!cancelled) {
          setStatus("Aun no se ha verificado. Te avisamos en cuanto este listo.")
        }
      } catch {
        if (!cancelled) {
          setStatus("No pudimos verificar el estado todavia.")
        }
      }
    }

    const interval = window.setInterval(checkStatus, 3000)
    checkStatus()

    return () => {
      cancelled = true
      window.clearInterval(interval)
    }
  }, [flow?.checkUrl, flow?.confirmUrl])

  return (
    <div className="container mx-auto px-6 py-20 max-w-lg space-y-10">
      <div className="space-y-2 text-center">
        <p className="text-sm font-semibold text-blue-600">Identidad privada</p>
        <h1 className="text-3xl font-bold">Ingresa con Zikuani</h1>
        <p className="text-muted-foreground">
          Genera una prueba privada de identidad sin compartir tus datos. Te
          redirigiremos a Zikuani para validar y regresar al evento.
        </p>
      </div>

      <form onSubmit={startLogin} className="space-y-4">
        <div className="space-y-2">
          <label className="text-sm font-medium">Correo</label>
          <Input
            type="email"
            placeholder="Tu correo"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          <p className="text-xs text-muted-foreground">
            Usamos este valor para crear tu prueba unica (no compartimos tus
            datos).
          </p>
        </div>

        {error && <p className="text-red-500 text-sm">{error}</p>}

        <Button type="submit" className="w-full" disabled={loading}>
          {loading ? "Conectando..." : "Continuar con Zikuani"}
        </Button>
      </form>

      {flow?.verificationLink && (
        <div className="rounded-lg border p-4 space-y-3 bg-muted/30">
          <p className="font-semibold">Verifica tu identidad</p>
          <p className="text-sm text-muted-foreground">
            1) Abre el enlace para validar tu identidad en Zikuani.
            2) Al terminar, vuelve y confirma para regresar al evento.
          </p>
          {status && <p className="text-sm text-muted-foreground">{status}</p>}
          <div className="flex flex-col gap-3">
            <Button asChild variant="outline">
              <a href={flow.verificationLink} target="_blank" rel="noreferrer">
                Abrir verificacion
              </a>
            </Button>
            <Button onClick={handleConfirm}>Ya valide, continuar</Button>
          </div>
        </div>
      )}
    </div>
  )
}
