import type { Metadata } from "next"

import VisitRequestsClient from "./VisitRequestsClient"

export const metadata: Metadata = {
  title: "Visit Requests | PlotVisitor",
  description:
    "Review and manage your property visit requests.",
}

const VisitRequestsPage = () => {
  return <VisitRequestsClient />
}

export default VisitRequestsPage