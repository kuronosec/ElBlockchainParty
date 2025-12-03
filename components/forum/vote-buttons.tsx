"use client"

import { ArrowUp, ArrowDown } from "lucide-react"
import { createClient } from "@/lib/supabase/client"
import { useUser } from "@/hooks/use-user"
import { useRouter } from "next/navigation"

interface VoteButtonsProps {
  type: "thread" | "comment"
  id: string
  score: number | null
}

export function VoteButtons({ type, id, score }: VoteButtonsProps) {
  const supabase = createClient()
  const user = useUser()
  const router = useRouter()

  const vote = async (value: -1 | 1) => {
    if (!user) return alert("Inicia sesión para votar")

    const table =
      type === "thread"
        ? "forum_thread_votes"
        : "forum_comment_votes"

    const key =
      type === "thread" ? "thread_id" : "comment_id"

    await supabase.from(table).upsert({
      user_id: user.id,
      [key]: id,
      value,
    })

    router.refresh()
  }

  return (
    <div className="flex flex-col items-center text-xs text-muted-foreground">
      <button onClick={() => vote(1)}>
        <ArrowUp className="w-4 h-4" />
      </button>
      <span className="font-semibold">{score ?? 0}</span>
      <button onClick={() => vote(-1)}>
        <ArrowDown className="w-4 h-4" />
      </button>
    </div>
  )
}
