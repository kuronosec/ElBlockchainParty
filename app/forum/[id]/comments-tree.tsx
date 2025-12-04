"use client"

import { useMemo, useState } from "react"
import { createClient } from "@/lib/supabase/client"
import { useRouter } from "next/navigation"
import { useUser } from "@/hooks/use-user"
import { Textarea } from "@/components/ui/textarea"
import { Button } from "@/components/ui/button"
import { VoteButtons } from "@/components/forum/vote-buttons"

type RawComment = {
  id: string
  thread_id: string
  body: string | null
  author_id: string | null
  parent_comment_id: string | null
  created_at: string
  score: number | null
}

type CommentNode = RawComment & {
  replies: CommentNode[]
}

interface CommentsTreeProps {
  threadId: string
  comments: RawComment[]
}

export function CommentsTree({ threadId, comments }: CommentsTreeProps) {
  const tree = useMemo(() => buildCommentTree(comments), [comments])

  return (
    <div className="space-y-2">
      {tree.length === 0 ? (
        <p className="text-sm text-muted-foreground">
          Todavía no hay comentarios. Sé la primera persona en comentar.
        </p>
      ) : (
        tree.map((comment) => (
          <CommentNodeItem
            key={comment.id}
            comment={comment}
            depth={0}
            threadId={threadId}
          />
        ))
      )}
    </div>
  )
}

/**
 * Build a tree from a flat list of comments
 */
function buildCommentTree(comments: RawComment[]): CommentNode[] {
  const lookup: Record<string, CommentNode> = {}
  const roots: CommentNode[] = []

  comments.forEach((c) => {
    lookup[c.id] = { ...c, replies: [] }
  })

  comments.forEach((c) => {
    if (c.parent_comment_id && lookup[c.parent_comment_id]) {
      lookup[c.parent_comment_id].replies.push(lookup[c.id])
    } else if (!c.parent_comment_id) {
      roots.push(lookup[c.id])
    }
  })

  // Sort roots and replies by created_at asc
  const sortByDate = (a: CommentNode, b: CommentNode) =>
    new Date(a.created_at).getTime() - new Date(b.created_at).getTime()

  roots.sort(sortByDate)
  Object.values(lookup).forEach((node) => node.replies.sort(sortByDate))

  return roots
}

/**
 * Count all descendants for "Mostrar X respuestas"
 */
function countDescendants(node: CommentNode): number {
  return node.replies.reduce(
    (acc, child) => acc + 1 + countDescendants(child),
    0
  )
}

interface CommentNodeItemProps {
  comment: CommentNode
  depth: number
  threadId: string
}

function CommentNodeItem({ comment, depth, threadId }: CommentNodeItemProps) {
  const [isReplying, setIsReplying] = useState(false)
  const [replyBody, setReplyBody] = useState("")
  const [subtreeExpanded, setSubtreeExpanded] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  const supabase = createClient()
  const router = useRouter()
  const user = useUser()

  const hasReplies = comment.replies && comment.replies.length > 0
  const totalReplies = hasReplies ? countDescendants(comment) : 0

  const handleReply = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)

    if (!user) {
      setError("Debes iniciar sesión para responder.")
      return
    }

    if (!replyBody.trim()) {
      setError("La respuesta no puede estar vacía.")
      return
    }

    setLoading(true)

    const { error } = await supabase.from("forum_comments").insert({
      thread_id: threadId,
      parent_comment_id: comment.id,
      author_id: user!.id,
      body: replyBody.trim(),
    })

    if (error) {
      console.error("[forum] Reply error:", error)
      setError("No se pudo publicar la respuesta.")
    } else {
      setReplyBody("")
      setIsReplying(false)
      router.refresh()
    }

    setLoading(false)
  }

  // Visual tweaks based on depth
  const isReply = depth > 0
  const baseIndent = depth === 0 ? "" : "pl-6 border-l border-border/40"

  return (
    <div className={`flex gap-3 py-3 ${baseIndent}`}>
      {/* Voting column */}
      <div className="pt-1">
        <VoteButtons
          type="comment"
          id={comment.id}
          score={comment.score}
        />
      </div>

      {/* Content */}
      <div className="flex-1 space-y-1">
        <p className={`text-sm ${isReply ? "text-foreground" : "text-foreground"}`}>
          {comment.body}
        </p>

        {/* Meta + actions */}
        <div className="flex items-center gap-3 text-xs text-muted-foreground">
          {/* Placeholder for author/timestamp later */}
          <button
            type="button"
            onClick={() => setIsReplying((v) => !v)}
            className="underline underline-offset-2"
          >
            {isReplying ? "Cancelar" : "Responder"}
          </button>

          {hasReplies && depth >= 1 && !subtreeExpanded && (
            <button
              type="button"
              onClick={() => setSubtreeExpanded(true)}
              className="underline underline-offset-2"
            >
              Mostrar {totalReplies} respuesta{totalReplies !== 1 ? "s" : ""}
            </button>
          )}
        </div>

        {/* Reply form */}
        {isReplying && (
          <form onSubmit={handleReply} className="mt-2 space-y-2">
            <Textarea
              rows={3}
              value={replyBody}
              onChange={(e) => setReplyBody(e.target.value)}
              placeholder="Escribe tu respuesta…"
              className="text-sm"
              disabled={loading}
            />
            {error && (
              <p className="text-xs text-destructive">{error}</p>
            )}
            <div className="flex gap-2">
              <Button
                type="submit"
                size="sm"
                disabled={loading}
              >
                {loading ? "Publicando…" : "Responder"}
              </Button>
              <Button
                type="button"
                size="sm"
                variant="ghost"
                onClick={() => {
                  setIsReplying(false)
                  setReplyBody("")
                }}
              >
                Cancelar
              </Button>
            </div>
          </form>
        )}

        {/* Children */}
        {hasReplies && (
          <div className="mt-1 space-y-1">
            {depth < 1 || subtreeExpanded
              ? comment.replies.map((child) => (
                  <CommentNodeItem
                    key={child.id}
                    comment={child}
                    depth={depth + 1}
                    threadId={threadId}
                  />
                ))
              : null}
          </div>
        )}
      </div>
    </div>
  )
}
