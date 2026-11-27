"use client"

import {
  useEffect,
  useState,
} from "react"

import {
  onAuthStateChanged,
} from "firebase/auth"

import {
  useRouter,
} from "next/navigation"

import {
  Loader2,
} from "lucide-react"

import {
  firebaseAuth,
} from "@/lib/firebase/client"

const RequireAuth = ({
  children,
}: {
  children: React.ReactNode
}) => {
  const router = useRouter()

  const [checkingAuth, setCheckingAuth] =
    useState(true)

  const [allowed, setAllowed] =
    useState(false)

  useEffect(() => {
    const unsubscribe =
      onAuthStateChanged(
        firebaseAuth,
        (user) => {
          if (!user) {
            setAllowed(false)
            setCheckingAuth(false)

            router.replace(
              "/auth"
            )

            return
          }

          setAllowed(true)
          setCheckingAuth(false)
        }
      )

    return unsubscribe
  }, [router])

  if (
    checkingAuth ||
    !allowed
  ) {
    return (
      <div className="flex min-h-screen w-full items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="size-8 animate-spin text-primary" />

          <p className="text-sm text-muted-foreground">
            Checking your account...
          </p>
        </div>
      </div>
    )
  }

  return <>{children}</>
}

export default RequireAuth