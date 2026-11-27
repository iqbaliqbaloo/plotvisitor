import { NextResponse } from "next/server"

export const runtime = "nodejs"

export async function POST(request: Request) {
  try {
    const origin = request.headers.get("origin")
    if (origin && origin !== new URL(request.url).origin) {
      return NextResponse.json(
        { success: false, message: "Invalid request origin." },
        { status: 403 }
      )
    }

    if (Number(request.headers.get("content-length") || 0) > 12000) {
      return NextResponse.json(
        { success: false, message: "Inquiry is too large." },
        { status: 413 }
      )
    }

    const apiKey = process.env.RESEND_API_KEY
    const from = process.env.PROPERTY_INQUIRY_FROM_EMAIL

    if (!apiKey || !from) {
      return NextResponse.json(
        { success: false, message: "Email service not configured." },
        { status: 503 }
      )
    }

    const data = await request.json()

    if (!data || typeof data !== "object" || Array.isArray(data)) {
      return NextResponse.json(
        { success: false, message: "Invalid inquiry." },
        { status: 400 }
      )
    }

    if (data.website) {
      return NextResponse.json(
        { success: false, message: "Invalid inquiry." },
        { status: 400 }
      )
    }

    const name = String(data.name ?? "").trim()
    const email = String(data.email ?? "").trim()
    const phone = String(data.phone ?? "").trim()
    const message = String(data.message ?? "").trim()
    const propertyId = String(data.propertyId ?? "").trim()
    const propertyTitle = String(data.propertyTitle ?? "").trim()
    const role = String(data.role ?? "").trim()

    if (
      name.length < 2 || name.length > 100 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
      email.length > 254 ||
      phone.length < 5 || phone.length > 30 ||
      message.length < 5 || message.length > 3000 ||
      !propertyId || propertyId.length > 100 ||
      !propertyTitle || propertyTitle.length > 200 ||
      role.length > 60
    ) {
      return NextResponse.json(
        { success: false, message: "Check your inquiry details." },
        { status: 400 }
      )
    }

    const content = [
      "Plot Visitor Property Inquiry",
      "Property: " + propertyTitle,
      "Property ID: " + propertyId,
      "Name: " + name,
      "Email: " + email,
      "Phone: " + phone,
      "Role: " + role,
      "Similar properties: " + (data.notifySimilar === true ? "Yes" : "No"),
      "",
      "Message:",
      message
    ].join("\n")

    const result = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        from,
        to: ["support@plotvisitor.com"],
        reply_to: email,
        subject: "Property Inquiry - " + propertyId,
        text: content
      }),
      signal: AbortSignal.timeout(15000)
    })

    if (!result.ok) {
      console.error("Email provider error:", result.status)
      return NextResponse.json(
        { success: false, message: "Email sending failed." },
        { status: 502 }
      )
    }

    const sent = await result.json()

    if (!sent.id) {
      return NextResponse.json(
        { success: false, message: "Email not confirmed." },
        { status: 502 }
      )
    }

    return NextResponse.json({
      success: true,
      message: "Inquiry accepted by email service."
    })
  } catch (error) {
    console.error("Inquiry error:", error)
    return NextResponse.json(
      { success: false, message: "Unable to send inquiry." },
      { status: 500 }
    )
  }
}
