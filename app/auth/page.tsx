import type { Metadata } from "next"
import Link from "next/link"

import AuthShell from "@/components/auth/AuthShell"
import LoginForm from "@/components/auth/LoginForm"

export const metadata: Metadata = {
  title: "Log In | PlotVisitor",
  description: "Log in to your PlotVisitor account to manage your listings and saved properties.",
}

export default function LoginPage() {
  return (
    <AuthShell
      title="Welcome Back"
      description="Log in to continue exploring verified plots and properties."
      footer={
        <>
          Don&apos;t have an account?{" "}
          <Link href="/auth/signup" className="font-medium text-primary hover:underline">
            Sign up
          </Link>
        </>
      }
    >
      <LoginForm />
    </AuthShell>
  )
}
