"use client"

import { useState, type FormEvent } from "react"
import { Mail } from "lucide-react"

export default function NewsletterSignup() {
  const [email, setEmail] = useState("")

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!email.trim()) return

    const subject = encodeURIComponent("PlotVisitor Newsletter Subscription")
    const body = encodeURIComponent(
      `Please register my email for the PlotVisitor newsletter:\n\n${email.trim()}`
    )

    window.location.href =
      `mailto:support@plotvisitor.com?subject=${subject}&body=${body}`
  }

  return (
    <div className="mt-8 w-full max-w-[390px]">
      <h3 className="mb-4 text-[17px] font-bold text-white sm:text-[18px]">
        Subscribe to our newsletter
      </h3>

      <form
        onSubmit={handleSubmit}
        className="flex min-w-0 items-center rounded-xl bg-white p-1 shadow-[0_5px_25px_rgba(0,0,0,0.15)]"
      >
        <Mail
          aria-hidden="true"
          className="ml-2 size-5 shrink-0 text-slate-500"
        />

        <input
          type="email"
          name="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Enter your email"
          aria-label="Newsletter email address"
          className="min-w-0 flex-1 bg-transparent px-2 py-3 text-[13px] text-slate-900 outline-none placeholder:text-slate-500 sm:text-sm"
        />

        <button
          type="submit"
          className="shrink-0 rounded-lg bg-[#D5A52A] hover:bg-[#F0C65C] px-3 py-3 text-[13px] font-bold text-[#09182f] shadow-sm min-h-11 transition-colors duration-200 active:bg-[#B58A2A] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#d7a23e] motion-reduce:transition-none sm:px-4 sm:text-sm"
        >
          Subscribe
        </button>
      </form>
      <p className="mt-2 text-xs leading-5 text-slate-300">
        Opens your email app to send a subscription request.
      </p>
    </div>
  )
}