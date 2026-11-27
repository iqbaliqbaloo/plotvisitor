import type { Metadata } from "next"

import AiAssistantClient from "./AiAssistantClient"

export const metadata: Metadata = {
  title: "AI Assistant | PlotVisitor Portal",
}

export default function AiAssistantPage() {
  return <AiAssistantClient />
}
