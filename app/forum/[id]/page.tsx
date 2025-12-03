import { notFound } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { Card } from "@/components/ui/card"
import { CommentForm } from "./comment-form"

interface ForumThreadPageProps {
  params: Promise<{ id: string }>
}

export default async function ForumThreadPage(props: ForumThreadPageProps) {
  const { id } = await props.params; // ✅ FIX: unwrap params

  const supabase = await createClient()

  const { data: thread, error: threadError } = await supabase
    .from("forum_threads_with_score")
    .select("*")
    .eq("id", id)
    .single()

  if (threadError || !thread) {
    console.error("[forum] Thread not found:", threadError)
    return notFound()
  }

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
          <div className="flex items-start justify-between gap-6">
            <div>
              <h1 className="text-2xl font-bold mb-3">{thread.title}</h1>
              {thread.body && (
                <p className="text-muted-foreground whitespace-pre-wrap">
                  {thread.body}
                </p>
              )}
            </div>
            <div className="flex flex-col items-center text-xs text-muted-foreground">
              <span className="text-xl font-semibold">
                {(thread as any).score ?? 0}
              </span>
              <span>votos</span>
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
                  className="border border-border p-3 flex items-start justify-between gap-4"
                >
                  <p className="text-sm text-foreground whitespace-pre-wrap">
                    {c.body}
                  </p>
                  <div className="flex flex-col items-center text-xs text-muted-foreground">
                    <span className="text-sm font-semibold">
                      {(c as any).score ?? 0}
                    </span>
                    <span>votos</span>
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
