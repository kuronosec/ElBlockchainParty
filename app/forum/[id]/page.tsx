import { notFound } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { Card } from "@/components/ui/card"
import { VoteButtons } from "@/components/forum/vote-buttons"
import { CommentForm } from "./comment-form"
import { CommentsTree } from "./comments-tree"
import Navbar from "@/components/navbar"
import { Nav } from "react-day-picker"

interface ForumThreadPageProps {
  params: Promise<{ id: string }>
}

export default async function ForumThreadPage(props: ForumThreadPageProps) {
  const { id } = await props.params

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
      <Navbar />


      <section className="flex justify-center">
        {/* Reserved space for future sidebar/channels */}
        <aside className="hidden md:block w-56" />

        <div className="flex-1 max-w-5xl px-4 py-10 space-y-10">
          {/* Thread */}
          <Card className="border border-border/70 shadow-sm rounded-md p-5">
            <div className="flex gap-4 items-start">
              <div className="pt-1">
                <VoteButtons
                  type="thread"
                  id={thread.id}
                  score={(thread as any).score ?? 0}
                />
              </div>

              <div className="flex-1 space-y-3">
                <h1 className="text-2xl font-semibold leading-tight">
                  {thread.title}
                </h1>
                {thread.body && (
                  <p className="text-basetext-muted-foreground whitespace-pre-wrap">
                    {thread.body}
                  </p>
                )}
                <p className="text-xs text-muted-foreground">
                  {(thread as any).score ?? 0} voto
                  {((thread as any).score ?? 0) === 1 ? "" : "s"}
                </p>
              </div>
            </div>
          </Card>

          {/* New comment form */}
          <section className="space-y-4">
            <h2 className="text-base font-semibold uppercase tracking-wide text-muted-foreground">
              Agregar comentario
            </h2>
            <CommentForm threadId={thread.id} />
          </section>

          {/* Comments tree */}
          <section className="space-y-4">
            <h2 className="text-base font-semibold uppercase tracking-wide text-muted-foreground">
              Comentarios
            </h2>
            <CommentsTree
              threadId={thread.id}
              comments={comments ?? []}
            />
          </section>
        </div>
      </section>

      <footer className="border-t border-border mt-10">
        <div className="max-w-5xl mx-auto px-4 py-6 text-xs text-muted-foreground flex justify-between">
          <span>© 2025 El Blockchain Party</span>
          <span>Construyendo herramientas para una democracia más transparente.</span>
        </div>
      </footer>
    </main>
  )
}
