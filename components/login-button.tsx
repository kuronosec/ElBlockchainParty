"use client"

import Link from "next/link"
import { Button } from "@/components/ui/button"
import { useUser } from "@/hooks/use-user"
import { createClient } from "@/lib/supabase/client"

export default function LoginButton() {
  const user = useUser()
  const supabase = createClient()

  const handleLogout = async () => {
    await supabase.auth.signOut()
    window.location.reload()
  }

  // Logged out → show login
  if (!user) {
    return (
      <Button variant="outline" asChild>
        <Link href="/login">Iniciar sesión</Link>
      </Button>
    )
  }

  // Logged in → show profile + logout
  return (
    <div className="flex items-center gap-3">
      <span className="text-sm text-muted-foreground">
        {user.email}
      </span>
      <Button variant="outline" onClick={handleLogout}>
        Cerrar sesión
      </Button>
    </div>
  )
}
