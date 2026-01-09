"use client"

import { useEffect, useRef, useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"

type FlowState = {
  verificationLink?: string
  confirmUrl?: string
  checkUrl?: string
  state?: string
  redirect?: string
}

type CallbackResult = {
  valid: boolean
  userId?: string
  accessToken?: string
  expiresIn?: number
  proof?: unknown
  error?: string
}

type QrConstructor = new (
  element: HTMLElement,
  options: { text: string; width: number; height: number },
) => void

let qrScriptPromise: Promise<void> | null = null

function loadQrScript() {
  if (qrScriptPromise) {
    return qrScriptPromise
  }
  qrScriptPromise = new Promise((resolve, reject) => {
    const script = document.createElement("script")
    script.src =
      "https://cdnjs.cloudflare.com/ajax/libs/qrcodejs/1.0.0/qrcode.min.js"
    script.async = true
    script.onload = () => resolve()
    script.onerror = () => reject(new Error("Failed to load QR script"))
    document.body.appendChild(script)
  })
  return qrScriptPromise
}

declare global {
  interface Window {
    QRCode?: QrConstructor
  }
}

export default function ZikuaniLoginPage() {
  const [email, setEmail] = useState("")
  const [flow, setFlow] = useState<FlowState | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [status, setStatus] = useState<string | null>(null)
  const [result, setResult] = useState<CallbackResult | null>(null)
  const [callbackLoading, setCallbackLoading] = useState(false)
  const [qrError, setQrError] = useState<string | null>(null)
  const apiBaseUrl = process.env.NEXT_PUBLIC_ZIKUANI_BACKEND_URL || ""
  const qrRef = useRef<HTMLDivElement | null>(null)

  const startLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setLoading(true)
    setFlow(null)
    setResult(null)

    try {
      const resp = await fetch(`${apiBaseUrl}/api/auth/login`, {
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
    const url = new URL(window.location.href)
    const code = url.searchParams.get("code")
    const scope = url.searchParams.get("scope")

    if (!code) {
      return
    }

    setCallbackLoading(true)
    setResult(null)

    const fetchResult = async () => {
      try {
        const params = new URLSearchParams({ code })
        if (scope) {
          params.set("scope", scope)
        }
        const resp = await fetch(`/api/auth/callback?${params.toString()}`)
        const data = (await resp.json()) as CallbackResult
        if (!resp.ok) {
          setError(data?.error || "No pudimos validar la prueba.")
          return
        }
        setResult(data)
      } catch (err) {
        console.error(err)
        setError("No pudimos validar la prueba.")
      } finally {
        setCallbackLoading(false)
      }
    }

    fetchResult()
  }, [apiBaseUrl])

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

  useEffect(() => {
    if (!flow?.verificationLink) {
      return
    }
    const target = qrRef.current
    if (!target) {
      return
    }
    setQrError(null)
    target.innerHTML = ""

    const renderQr = async () => {
      try {
        if (!window.QRCode) {
          await loadQrScript()
        }
        if (!window.QRCode) {
          throw new Error("QRCode not available")
        }
        new window.QRCode(target, {
          text: flow.verificationLink,
          width: 256,
          height: 256,
        })
      } catch (err) {
        console.error(err)
        setQrError("No pudimos cargar el codigo QR.")
      }
    }

    renderQr()
  }, [flow?.verificationLink])

  return (
    <div className="container mx-auto px-6 py-20 max-w-lg space-y-10">
      <div className="space-y-2 text-center">
        <h1 className="text-3xl font-bold">Ingresa con Zikuani</h1>
        <p className="text-muted-foreground">
          Genera una prueba privada de identidad sin compartir tus datos.
        </p>
      </div>

      {!result?.valid && (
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
          </div>

          {error && <p className="text-red-500 text-sm">{error}</p>}

          {!flow?.verificationLink && (
            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? "Conectando..." : "Continuar con Zikuani"}
            </Button>
          )}
        </form>
      )}

      {flow?.verificationLink && (
        <div className="rounded-lg border p-4 space-y-3 bg-muted/30">
          <p className="font-semibold">Escanea el codigo QR</p>
          <p className="text-sm text-muted-foreground">
            1) Abre Rarime en tu telefono y escanea el QR para validar tu identidad.
            2) Cuando termines, vuelve y confirma para regresar al evento.
          </p>
          {status && <p className="text-sm text-muted-foreground">{status}</p>}
          <div className="flex flex-col items-center gap-3">
            <div
              ref={qrRef}
              className="bg-white p-2 rounded-md w-fit"
              aria-label="Codigo QR de verificacion"
            />
            {qrError && (
              <p className="text-xs text-red-500">
                {qrError}
              </p>
            )}
          </div>
          <div className="flex flex-col gap-3">
            <Button asChild variant="outline">
              <a href={flow.verificationLink} target="_blank" rel="noreferrer">
                Abrir enlace en otra pestaña
              </a>
            </Button>
            <Button onClick={handleConfirm}>Ya valide, continuar</Button>
          </div>
        </div>
      )}

      {callbackLoading && (
        <p className="text-sm text-muted-foreground">
          Validando la prueba...
        </p>
      )}

      {result?.valid && (
        <div className="rounded-lg border p-4 space-y-3">
          <p className="font-semibold text-green-600">Validacion exitosa</p>
          <div className="space-y-2 text-sm">
            <p>
              <span className="font-medium">Usuario:</span>{" "}
              {result.userId || "N/A"}
            </p>
            <p>
              <span className="font-medium">Expira en:</span>{" "}
              {result.expiresIn ? `${result.expiresIn}s` : "N/A"}
            </p>
          </div>
          <div className="rounded-md bg-muted p-3 text-xs font-mono whitespace-pre-wrap break-all">
            {JSON.stringify(result.proof, null, 2)}
          </div>
        </div>
      )}
    </div>
  )
}
