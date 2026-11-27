import {
  NextResponse,
} from "next/server"

import {
  verifyEmailOtpToken,
} from "@/lib/server/email-otp"

export const runtime =
  "nodejs"

export async function POST(
  request: Request
) {
  try {
    const body =
      (await request.json()) as {
        email?: string
        code?: string
        token?: string
      }

    const email =
      body.email
        ?.trim()
        .toLowerCase()

    const code =
      body.code
        ?.trim()

    const token =
      body.token
        ?.trim()

    if (
      !email ||
      !code ||
      !token
    ) {
      return NextResponse.json(
        {
          error:
            "Email, verification code and token are required.",
        },
        {
          status: 400,
        }
      )
    }

    if (
      !/^\d{6}$/.test(
        code
      )
    ) {
      return NextResponse.json(
        {
          error:
            "Verification code must be 6 digits.",
        },
        {
          status: 400,
        }
      )
    }

    const valid =
      verifyEmailOtpToken({
        email,
        code,
        token,
      })

    if (!valid) {
      return NextResponse.json(
        {
          error:
            "Invalid or expired verification code.",
        },
        {
          status: 400,
        }
      )
    }

    return NextResponse.json(
      {
        success: true,
        verified: true,
      },
      {
        status: 200,
      }
    )
  } catch (error) {
    console.error(
      "Email OTP verification failed:",
      error
    )

    return NextResponse.json(
      {
        error:
          "Unable to verify the code.",
      },
      {
        status: 500,
      }
    )
  }
}