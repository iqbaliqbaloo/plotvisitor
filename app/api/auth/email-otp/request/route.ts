import { NextResponse } from "next/server"
import { Resend } from "resend"

import {
  createEmailOtpToken,
  generateEmailOtp,
} from "@/lib/server/email-otp"

export const runtime = "nodejs"

const emailPattern =
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export async function POST(
  request: Request
) {
  try {
    const body =
      (await request.json()) as {
        email?: string
      }

    const email =
      body.email
        ?.trim()
        .toLowerCase()

    if (
      !email ||
      !emailPattern.test(email)
    ) {
      return NextResponse.json(
        {
          error:
            "Please enter a valid email address.",
        },
        {
          status: 400,
        }
      )
    }

    const resendApiKey =
      process.env.RESEND_API_KEY

    const resendFromEmail =
      process.env.RESEND_FROM_EMAIL

    if (!resendApiKey) {
      return NextResponse.json(
        {
          error:
            "Email service is not configured.",
        },
        {
          status: 500,
        }
      )
    }

    if (!resendFromEmail) {
      return NextResponse.json(
        {
          error:
            "Sender email is not configured.",
        },
        {
          status: 500,
        }
      )
    }

    const code =
      generateEmailOtp()

    const token =
      createEmailOtpToken({
        email,
        code,
      })

    const resend =
      new Resend(
        resendApiKey
      )

    const {
      error,
    } =
      await resend.emails.send({
        from:
          resendFromEmail,

        to:
          email,

        subject:
          "Your PlotVisitor verification code",

        html: `
          <div style="font-family:Arial,sans-serif;max-width:520px;margin:0 auto;padding:24px;">
            <h2 style="margin:0 0 16px;color:#111827;">
              Verify your PlotVisitor account
            </h2>

            <p style="color:#4b5563;font-size:15px;line-height:1.6;">
              Use the verification code below to continue creating your PlotVisitor account.
            </p>

            <div style="
              margin:24px 0;
              padding:18px;
              text-align:center;
              border-radius:12px;
              background:#f3f4f6;
              font-size:32px;
              font-weight:700;
              letter-spacing:8px;
              color:#111827;
            ">
              ${code}
            </div>

            <p style="color:#6b7280;font-size:13px;line-height:1.6;">
              This code expires in 10 minutes.
            </p>

            <p style="color:#6b7280;font-size:13px;line-height:1.6;">
              If you did not request this code, you can ignore this email.
            </p>
          </div>
        `,
      })

    if (error) {
      console.error(
        "Resend OTP email failed:",
        error
      )

      return NextResponse.json(
        {
          error:
            "Unable to send verification code.",
        },
        {
          status: 500,
        }
      )
    }

    return NextResponse.json(
      {
        success: true,
        token,
      },
      {
        status: 200,
      }
    )
  } catch (error) {
    console.error(
      "Email OTP request failed:",
      error
    )

    return NextResponse.json(
      {
        error:
          "Unable to send verification code.",
      },
      {
        status: 500,
      }
    )
  }
}