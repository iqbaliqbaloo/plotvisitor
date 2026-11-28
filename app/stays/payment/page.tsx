import type { Metadata } from "next"
import PaymentClient from "./PaymentClient"
export const metadata: Metadata = { title: "Payment Coming Soon | Plot Visitor", robots: { index: false, follow: false } }
export default function StayPaymentPage(){return <PaymentClient/>}
