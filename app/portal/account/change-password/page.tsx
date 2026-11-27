import type { Metadata } from "next"

import ChangePasswordForm from "@/components/portal/account/ChangePasswordForm"

export const metadata: Metadata = {
  title: "Change Password | PlotVisitor",
  description:
    "Update your PlotVisitor account password.",
}

export default function ChangePasswordPage() {
  return (
    <div className="flex w-full flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">
          Change Password
        </h1>

        <p className="mt-1 text-sm text-muted-foreground">
          Enter your current password and choose a new
          secure password.
        </p>
      </div>

      <section className="mx-auto w-full max-w-xl rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-6">
        <ChangePasswordForm />
      </section>
    </div>
  )
}