
import { NextResponse } from "next/server"
import nodemailer from "nodemailer"

import {
  createEmailOtpToken,
  generateEmailOtp,
} from "@/lib/server/email-otp"

export const runtime = "nodejs"

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      email?: string
    }

    const email = body.email?.trim().toLowerCase()

    if (!email || !emailPattern.test(email)) {
      return NextResponse.json(
        { error: "Please enter a valid email address." },
        { status: 400 }
      )
    }

    const host = process.env.SMTP_HOST
    const port = Number(process.env.SMTP_PORT)
    const user = process.env.SMTP_USER
    const password = process.env.SMTP_PASSWORD
    const from = process.env.SMTP_FROM

    if (
      !host ||
      !Number.isInteger(port) ||
      port < 1 ||
      port > 65535 ||
      !user ||
      !password ||
      !from
    ) {
      return NextResponse.json(
        { error: "Temporary email service is not configured." },
        { status: 500 }
      )
    }

    const code = generateEmailOtp()

    const token = createEmailOtpToken({
      email,
      code,
    })

    const transporter = nodemailer.createTransport({
      host,
      port,
      secure: port === 465,
      auth: {
        user,
        pass: password,
      },
    })

    await transporter.sendMail({
      from,
      to: email,
      subject: "Your Plot Visitor verification code",
      text: `Your Plot Visitor verification code is ${code}. This code expires in 10 minutes.`,
      html: `
        <div style="font-family:Arial,sans-serif;max-width:520px;margin:auto;padding:24px">
          <h2>Verify your Plot Visitor account</h2>
          <p>Enter the following verification code:</p>
          <div style="font-size:32px;font-weight:bold;letter-spacing:8px;background:#f3f4f6;padding:20px;text-align:center;border-radius:12px">
            ${code}
          </div>
          <p>This code expires in 10 minutes.</p>
          <p>If you did not request this code, ignore this email.</p>
        </div>
      `,
    })

    return NextResponse.json(
      {
        success: true,
        token,
      },
      { status: 200 }
    )
  } catch (error) {
    console.error("Temporary SMTP OTP failed:", error)

    return NextResponse.json(
      { error: "Unable to send verification code." },
      { status: 500 }
    )
  }
}
