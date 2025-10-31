"use client"

import { useState } from "react"
import Link from "next/link"

import { Logo } from "@/components/logo"
import { Button } from "@/components/ui/button"
import { authClient, useSession } from "@/lib/auth-client"
import { motion } from "motion/react"
import { useRouter } from "next/navigation"

export function Navbar() {
  const { data: session } = useSession()
  const user = session?.user ?? null
  const [isSigningOut, setIsSigningOut] = useState(false)
  const router = useRouter()

  const handleLogout = async () => {
    try {
      setIsSigningOut(true)
      await authClient.signOut()
      router.refresh()
    } catch (error) {
      console.error(error)
    } finally {
      setIsSigningOut(false)
    }
  }

  const username = user?.name ?? user?.email ?? "Account"

  return (
    <header className="border-b border-border">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between px-4">
        <Link href="/" className="flex items-center gap-2">
          <Logo className="h-6 w-auto" />
        </Link>
        {user ? (
          <div className="flex items-center gap-4">
            <span className="text-sm text-muted-foreground">{username}</span>
            <Button variant="outline" onClick={handleLogout} disabled={isSigningOut}>
              {isSigningOut ? "Signing out" : "Log out"}
            </Button>
          </div>
        ) : (
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              asChild
              className="group relative overflow-hidden"
            >
              <Link href="/login" className="relative flex items-center">
                <motion.span
                  aria-hidden="true"
                  className="absolute inset-0 bg-primary transition-transform duration-200 ease-out -rotate-45 scale-y-300 scale-x-120 translate-x-[-130%] translate-y-full group-hover:translate-x-0 group-hover:translate-y-0"
                />
                <span className="relative z-10 transition-colors duration-800 group-hover:text-black">
                  Log in
                </span>
              </Link>
            </Button>
            <Button asChild>
              <Link href="/signup">Sign up</Link>
            </Button>
          </div>
        )}
      </div>
    </header>
  )
}


