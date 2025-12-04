import Link from "next/link"
import { createClient } from "@/lib/supabase/server"
import { VoteButtons } from "@/components/forum/vote-buttons"
import { Button } from "@/components/ui/button"
import NewThreadForm from "./new-thread-form"
import Navbar from "@/components/navbar"

export default async function ForumPage() {
  const supabase = await createClient()

  const { data: threads, error } = await supabase
    .from("forum_threads_with_score")
    .select("*")
    .order("created_at", { ascending: false })

  if (error) {
    console.error("[forum] Error loading threads:", error)
  }

  return (
    <main className="min-h-screen bg-background">
        <Navbar />


      <section className="flex justify-center">
        <aside className="hidden md:block w-56" />

        <div className="flex-1 max-w-5xl px-4 py-10 space-y-8">
          <div className="flex items-center justify-between">
            <h1 className="text-xl font-semibold">Foro ciudadano</h1>
          </div>

          <NewThreadForm />

          <section className="space-y-4">
            {threads && threads.length > 0 ? (
              threads.map((t) => (
                <div
                  key={t.id}
                  className="flex gap-3 items-start py-3 border-b border-border/40"
                >
                  <div className="pt-1">
                    <VoteButtons
                      type="thread"
                      id={t.id}
                      score={(t as any).score ?? 0}
                    />
                  </div>
                  <div className="flex-1 space-y-1">
                    <Link
                      href={`/forum/${t.id}`}
                      className="text-s font-medium hover:underline"
                    >
                      {t.title}
                    </Link>
                    {t.body && (
                      <p className="text-s text-muted-foreground line-clamp-2">
                        {t.body}
                      </p>
                    )}
                    <p className="text-[11px] text-muted-foreground">
                      {(t as any).score ?? 0} voto
                      {((t as any).score ?? 0) === 1 ? "" : "s"}
                    </p>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-sm text-muted-foreground">
                Todavía no hay temas. Crea el primero.
              </p>
            )}
          </section>
        </div>
      </section>
    </main>
  )
}
