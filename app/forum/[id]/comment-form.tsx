"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Textarea } from "@/components/ui/textarea"
import { Button } from "@/components/ui/button"
import { createClient as createBrowserClient } from "@/lib/supabase/client"
import { useUser } from "@/hooks/use-user"

interface CommentFormProps {
  threadId: string
}

export function CommentForm({ threadId }: CommentFormProps) {
  const [body, setBody] = useState("")
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const router = useRouter()
  const user = useUser()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)

    if (!body.trim()) {
      setError("El comentario no puede estar vacío.")
      return
    }

    setIsSubmitting(true)

    try {
      const supabase = createBrowserClient()
      const { error } = await supabase.from("forum_comments").insert({
        thread_id: threadId,
        body: body.trim(),
        parent_comment_id: null,
        author_id: user!.id,
      })

      if (error) {
        console.error("[forum] Error creating comment:", error)
        setError("No se pudo publicar el comentario. Intentalo de nuevo.")
      } else {
        setBody("")
        // refresh data
        router.refresh()
      }
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3 border border-border rounded-lg p-4">
      <h2 className="text-sm font-semibold">Agregar un comentario</h2>
      <Textarea
        placeholder="Escribe tu comentario..."
        value={body}
        onChange={(e) => setBody(e.target.value)}
        rows={3}
        disabled={isSubmitting}
      />
      {error && <p className="text-xs text-destructive">{error}</p>}
      <Button type="submit" size="sm" disabled={isSubmitting}>
        {isSubmitting ? "Publicando..." : "Publicar comentario"}
      </Button>
    </form>
  )
}
