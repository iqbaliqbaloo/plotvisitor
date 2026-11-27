import type { ReactNode } from "react"
import Container from "@/components/shared/Container"

interface AuthShellProps {
  title: string
  description: string
  children: ReactNode
  footer: ReactNode
}

const AuthShell = ({ title, description, children, footer }: AuthShellProps) => {
  return (
    <main className="w-full py-10">
      <Container>
        <div className="mx-auto flex w-full max-w-md flex-col items-center gap-8">

          <div className="flex w-full flex-col gap-2 text-center">
            <h1 className="text-2xl font-bold text-foreground md:text-3xl">
              {title}
            </h1>
            <p className="text-sm leading-relaxed text-muted-foreground md:text-base">
              {description}
            </p>
          </div>

          <div className="w-full rounded-xl border border-border bg-card p-6 shadow-md md:p-8">
            {children}
          </div>

          <div className="text-sm text-muted-foreground">{footer}</div>
        </div>
      </Container>
    </main>
  )
}

export default AuthShell
