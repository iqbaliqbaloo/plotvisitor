import Link from "next/link"

export default function SubscriptionPage() {
  return (
    <main className="mx-auto flex min-h-[60vh] max-w-2xl flex-col items-center justify-center gap-5 px-6 text-center">
      <h1 className="text-3xl font-bold">
        PlotVisitor Free Access
      </h1>

      <p className="text-muted-foreground">
        PlotVisitor website features are currently available
        without purchasing a subscription plan.
      </p>

      <Link
        href="/portal"
        className="rounded-xl bg-primary px-6 py-3 font-medium text-primary-foreground"
      >
        Back to Dashboard
      </Link>
    </main>
  )
}
