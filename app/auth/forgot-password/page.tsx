import type { Metadata } from "next"
import Link from "next/link"

import AuthShell from "@/components/auth/AuthShell"
import ForgotPasswordForm from "@/components/auth/ForgotPasswordForm"

export const metadata: Metadata = {
  title: "Forgot Password | PlotVisitor",
  description: "Recover access to your PlotVisitor account.",
}

export default function ForgotPasswordPage() {
  return (
    <AuthShell
      title="Forgot Password?"
      description="Enter the email associated with your account and we'll send you instructions."
      footer={
        <>
          Remembered your password?{" "}
          <Link href="/auth" className="font-medium text-primary hover:underline">
            Log in
          </Link>
        </>
      }
    >
      <ForgotPasswordForm />
    </AuthShell>
  )
}
