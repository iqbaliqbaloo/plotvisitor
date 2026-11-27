import Link from "next/link"
import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "Payment Coming Soon | Plot Visitor",
  robots: { index: false, follow: false },
}

export default function StayPaymentPage() {
  return (
    <main className="mx-auto flex min-h-[65vh] max-w-3xl items-center justify-center px-5 py-16">
      <div className="w-full rounded-3xl border border-slate-200 bg-white px-6 py-14 text-center shadow-sm sm:px-12">
        <div className="mx-auto flex size-16 items-center justify-center rounded-2xl bg-[#FFF5DB] text-3xl">
          🏡
        </div>

        <p className="mt-7 text-xs font-bold uppercase tracking-[0.16em] text-[#B58A2A]">
          Plot Visitor Short Stays
        </p>

        <h1 className="mt-3 text-4xl font-extrabold text-[#102B4D]">
          Coming Soon
        </h1>

        <p className="mx-auto mt-5 max-w-md text-base leading-7 text-slate-600">
          Online reservations and secure payments are coming soon.
          We are preparing a simpler and safer booking experience.
        </p>

        <div className="mx-auto mt-7 max-w-md rounded-xl bg-amber-50 p-4 text-sm text-amber-900">
          No reservation has been created and no payment
          has been collected.
        </div>

        <Link
          href="/stays"
          className="mt-8 inline-flex rounded-xl bg-[#102B4D] px-7 py-3 font-bold text-white hover:bg-[#173E69]"
        >
          Back to Short Stays
        </Link>
      </div>
    </main>
  )
}