import type { Metadata } from "next"

import ChatsClient from "./ChatsClient"

export const metadata: Metadata = {
  title: "Chats | PlotVisitor Portal",
}

export default function ChatsPage() {
  return <ChatsClient />
}
