import type {
  Metadata,
} from "next"

import Link from "next/link"

import {
  Plus,
} from "lucide-react"

import MyListingsClient from "./MyListingsClient"

export const metadata: Metadata = {
  title:
    "My Listings | PlotVisitor",
  description:
    "Manage your property listings.",
}

export default function MyListingsPage() {
  return (
    <div className="flex w-full flex-col gap-6">

      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">

        <div>
          <h1 className="text-2xl font-bold text-foreground">
            My Listings
          </h1>

          <p className="mt-1 text-sm text-muted-foreground">
            Add and manage your property listings.
          </p>
        </div>

        <Link
          href="/portal/account/my-listings/add"
          className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-primary px-5 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90"
        >
          <Plus className="size-5" />

          Add Property
        </Link>

      </div>

      <MyListingsClient />

    </div>
  )
}