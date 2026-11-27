import type { Metadata } from "next"
import Link from "next/link"

import AuthShell from "@/components/auth/AuthShell"
import SignupForm from "@/components/auth/SignupForm"

export const metadata: Metadata = {
  title: "Sign Up | PlotVisitor",
  description: "Create a PlotVisitor account to browse verified plots and connect with trusted dealers.",
}

export default function SignupPage() {
  return (
    <AuthShell
      title="Create Your Account"
      description="Sign up to browse verified plots and connect with trusted dealers."
      footer={
        <>
          Already have an account?{" "}
          <Link href="/auth" className="font-medium text-primary hover:underline">
            Log in
          </Link>
        </>
      }
    >
      <SignupForm />
    </AuthShell>
  )
}
