import { notFound } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { Card } from "@/components/ui/card"
import { CommentForm } from "./comment-form"
import { VoteButtons } from "@/components/forum/vote-buttons"

interface ForumThreadPageProps {
  params: Promise<{ id: string }>
}

export default async function ForumThreadPage(props: ForumThreadPageProps) {
  const { id } = await props.params // unwrap promised params

  const supabase = await createClient()

  // Load thread with score
  const { data: thread, error: threadError } = await supabase
    .from("forum_threads_with_score")
    .select("*")
    .eq("id", id)
    .single()

  if (threadError || !thread) {
    console.error("[forum] Thread not found:", threadError)
    return notFound()
  }

  // Load comments
  const { data: comments, error: commentsError } = await supabase
    .from("forum_comments_with_score")
    .select("*")
    .eq("thread_id", id)
    .order("created_at", { ascending: true })

  if (commentsError) {
    console.error("[forum] Error loading comments:", commentsError)
  }

  return (
    <main className="min-h-screen bg-background">
      <section className="container mx-auto px-6 py-12 space-y-10">

        {/* Thread */}
        <Card className="border border-border p-6">
          <div className="flex gap-6 items-start">

            {/* Vote buttons */}
            <VoteButtons
              type="thread"
              id={thread.id}
              score={thread.score}
            />

            {/* Thread content */}
            <div className="flex-1 space-y-3">
              <h1 className="text-2xl font-bold">{thread.title}</h1>
              <p className="text-muted-foreground whitespace-pre-wrap">
                {thread.body}
              </p>

              <p className="text-xs text-muted-foreground">
                {(thread as any).score ?? 0} votos
              </p>
            </div>
          </div>
        </Card>

        {/* Comment form */}
        <CommentForm threadId={thread.id} />

        {/* Comments */}
        <section className="space-y-4">
          <h2 className="text-lg font-semibold">Comentarios</h2>

          {comments && comments.length > 0 ? (
            <div className="space-y-3">
              {comments.map((c) => (
                <Card
                  key={c.id}
                  className="border border-border p-4 flex gap-4 items-start"
                >
                  {/* Comment voting */}
                  <VoteButtons
                    type="comment"
                    id={c.id}
                    score={c.score}
                  />

                  {/* Body */}
                  <div className="flex-1">
                    <p className="text-sm whitespace-pre-wrap">{c.body}</p>
                    <p className="text-xs text-muted-foreground mt-1">
                      {(c as any).score ?? 0} votos
                    </p>
                  </div>
                </Card>
              ))}
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">
              Todavía no hay comentarios. Sé la primera persona en comentar.
            </p>
          )}
        </section>
      </section>
    </main>
  )
}
