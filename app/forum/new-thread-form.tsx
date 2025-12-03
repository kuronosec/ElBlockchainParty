"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Textarea } from "@/components/ui/textarea"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { createClient as createBrowserClient } from "@/lib/supabase/client"
import { useUser } from "@/hooks/use-user"
import Link from "next/link"


export default function NewThreadForm() {
    const user = useUser()            // ← ADD THIS
  const [title, setTitle] = useState("")
  const [body, setBody] = useState("")
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const router = useRouter()

    if (!user) {
    return (
      <div className="border border-border p-4 rounded-lg text-center text-sm">
        Debes iniciar sesión para crear un tema.  
        <Link href="/login" className="underline ml-1">
          Iniciar sesión
        </Link>
      </div>
    )
  }


  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)

    if (!title.trim()) {
      setError("El título es obligatorio.")
      return
    }

    setIsSubmitting(true)

    try {
      const supabase = createBrowserClient()
      const { data, error } = await supabase
        .from("forum_threads")
        .insert({
          title: title.trim(),
          body: body.trim() || null,
  author_id: user.id,
        })
        .select("id")
        .single()

      if (error) {
        setError("No se pudo crear el tema. Inténtalo de nuevo.")
      } else if (data?.id) {
        setTitle("")
        setBody("")
        router.push(`/forum/${data.id}`)
      }
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    
    <form
      onSubmit={handleSubmit}
      className="space-y-3 border border-border rounded-lg p-4"
    >
      <h2 className="text-sm font-semibold">Crear un nuevo tema</h2>

      <Input
        placeholder="Título del tema"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        disabled={isSubmitting}
        required
      />

      <Textarea
        placeholder="Descripción o contexto (opcional)"
        value={body}
        onChange={(e) => setBody(e.target.value)}
        rows={3}
        disabled={isSubmitting}
      />

      {error && <p className="text-xs text-destructive">{error}</p>}

      <Button type="submit" size="sm" disabled={isSubmitting}>
        {isSubmitting ? "Creando..." : "Publicar tema"}
      </Button>
    </form>
  )
}
