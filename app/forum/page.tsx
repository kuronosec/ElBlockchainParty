import Link from "next/link"
import { createClient } from "@/lib/supabase/server"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import NewThreadForm from "./new-thread-form"
import { VoteButtons } from "@/components/forum/vote-buttons"

export default async function ForumPage() {
  const supabase = await createClient()

  const { data: threads, error } = await supabase
    .from("forum_threads_with_score")
    .select("*")
    .order("score", { ascending: false })
    .order("created_at", { ascending: false })
    .limit(50)

  if (error) {
    console.error("[forum] Error loading threads:", error)
  }

  return (
    <main className="min-h-screen bg-background">
      <section className="container mx-auto px-6 py-12 space-y-8">
        <header className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Foro</h1>
            <p className="text-muted-foreground mt-1">
              Espacio para ideas, propuestas y debate sobre el futuro de Costa Rica.
            </p>
          </div>
          <Button asChild variant="outline">
            <Link href="/#signup-form">Unirme al movimiento</Link>
          </Button>
        </header>

        <NewThreadForm />

        <div className="space-y-4 mt-6">
          {threads && threads.length > 0 ? (
            threads.map((thread) => (
              <Link key={thread.id} href={`/forum/${thread.id}`}>
                <Card className="border border-border p-4 hover:bg-muted/50 transition">
                  <div className="flex items-start justify-between gap-4">
                    <VoteButtons
  type="thread"
  id={thread.id}
  score={thread.score}
/>

                    <div>
                      <h2 className="text-lg font-semibold mb-1 line-clamp-2">
                        {thread.title}
                      </h2>
                      {thread.body && (
                        <p className="text-sm text-muted-foreground line-clamp-2">
                          {thread.body}
                        </p>
                      )}
                    </div>
                    <div className="flex flex-col items-center justify-center text-xs text-muted-foreground">
                      <span className="text-base font-semibold">
                        {(thread as any).score ?? 0}
                      </span>
                      <span>votos</span>
                    </div>
                  </div>
                </Card>
              </Link>
            ))
          ) : (
            <p className="text-muted-foreground text-sm">
              Aún no hay temas. Sé la primera persona en crear uno.
            </p>
          )}
        </div>
      </section>
    </main>
  )
}
