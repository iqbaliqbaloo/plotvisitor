import type { ReactNode } from "react"
import type { LucideIcon } from "lucide-react"

import Container from "@/components/shared/Container"

interface ErrorShellProps {
  icon: LucideIcon
  code?: string
  title: string
  description: string
  children?: ReactNode
}

const ErrorShell = ({
  icon: Icon,
  code,
  title,
  description,
  children,
}: ErrorShellProps) => {
  return (
    <main className="flex min-h-[70vh] w-full items-center py-16">
      <Container>
        <div className="mx-auto flex w-full max-w-lg flex-col items-center gap-5 text-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-full border border-gold/30 bg-gold/10">
            <Icon className="size-7 text-primary" />
          </div>

          {code && (
            <span className="text-xs font-semibold tracking-widest text-gold uppercase md:text-sm">
              Error {code}
            </span>
          )}

          <h1 className="text-3xl font-bold text-foreground md:text-4xl">
            {title}
          </h1>

          <p className="max-w-md text-sm leading-relaxed text-muted-foreground md:text-base">
            {description}
          </p>

          {children && (
            <div className="mt-2 flex flex-wrap items-center justify-center gap-3">
              {children}
            </div>
          )}
        </div>
      </Container>
    </main>
  )
}

export default ErrorShell
