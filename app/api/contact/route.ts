import {
  NextRequest,
  NextResponse,
} from "next/server"
import { Resend } from "resend"

export const runtime = "nodejs"

const CONTACT_EMAIL =
  process.env.CONTACT_EMAIL?.trim() ||
  "support@plotvisitor.com"

const emailRegex =
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/

const pakistanPhoneRegex =
  /^(?:03\d{9}|923\d{9}|\+923\d{9})$/

function normalizePhone(value: string) {
  return value
    .trim()
    .replace(/\s+/g, "")
}

function isValidPakistanPhone(
  value: string
) {
  return pakistanPhoneRegex.test(
    normalizePhone(value)
  )
}

function escapeHtml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;")
}

export async function POST(
  request: NextRequest
) {
  try {
    const resendApiKey =
      process.env.RESEND_API_KEY?.trim()

    if (!resendApiKey) {
      console.error(
        "CONTACT API: RESEND_API_KEY is missing."
      )

      return NextResponse.json(
        {
          success: false,
          message:
            "Email service is not configured.",
        },
        {
          status: 500,
        }
      )
    }

    const resend =
      new Resend(resendApiKey)

    let body: unknown

    try {
      body = await request.json()
    } catch (error) {
      console.error(
        "CONTACT API: Invalid JSON:",
        error
      )

      return NextResponse.json(
        {
          success: false,
          message:
            "Invalid form request.",
        },
        {
          status: 400,
        }
      )
    }

    const data =
      body &&
      typeof body === "object"
        ? (body as Record<
            string,
            unknown
          >)
        : {}

    const name =
      typeof data.name === "string"
        ? data.name.trim()
        : ""

    const email =
      typeof data.email === "string"
        ? data.email
            .trim()
            .toLowerCase()
        : ""

    const phone =
      typeof data.phone === "string"
        ? normalizePhone(data.phone)
        : ""

    const inquiryType =
      typeof data.inquiryType ===
      "string"
        ? data.inquiryType.trim()
        : ""

    const subject =
      typeof data.subject === "string"
        ? data.subject.trim()
        : ""

    const message =
      typeof data.message === "string"
        ? data.message.trim()
        : ""

    if (
      !name ||
      !email ||
      !phone ||
      !inquiryType ||
      !subject ||
      !message
    ) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Please fill in all required fields.",
        },
        {
          status: 400,
        }
      )
    }

    if (
      name.length < 2 ||
      name.length > 80
    ) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Please enter a valid full name.",
        },
        {
          status: 400,
        }
      )
    }

    if (!emailRegex.test(email)) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Please enter a valid email address.",
        },
        {
          status: 400,
        }
      )
    }

    if (
      !isValidPakistanPhone(phone)
    ) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Please enter a valid Pakistani mobile number, for example 03001234567 or +923001234567.",
        },
        {
          status: 400,
        }
      )
    }

    if (
      subject.length < 3 ||
      subject.length > 150
    ) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Subject must be between 3 and 150 characters.",
        },
        {
          status: 400,
        }
      )
    }

    if (
      message.length < 10 ||
      message.length > 5000
    ) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Message must be between 10 and 5000 characters.",
        },
        {
          status: 400,
        }
      )
    }

    const safeName =
      escapeHtml(name)

    const safeEmail =
      escapeHtml(email)

    const safePhone =
      escapeHtml(phone)

    const safeInquiryType =
      escapeHtml(inquiryType)

    const safeSubject =
      escapeHtml(subject)

    const safeMessage = escapeHtml(
      message
    ).replaceAll(
      "\n",
      "<br />"
    )

    const fromEmail =
      process.env.RESEND_FROM_EMAIL?.trim() ||
      "PlotVisitor <onboarding@resend.dev>"

    console.log(
      "CONTACT API: Sending email",
      {
        to: CONTACT_EMAIL,
        from: fromEmail,
        replyTo: email,
      }
    )

    const result =
      await resend.emails.send({
        from: fromEmail,

        to: [CONTACT_EMAIL],

        replyTo: email,

        subject: `[PlotVisitor Contact] ${subject}`,

        html: `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8" />

  <meta
    name="viewport"
    content="width=device-width, initial-scale=1.0"
  />
</head>

<body
  style="
    margin:0;
    padding:0;
    background:#f4f6f5;
    font-family:Arial,Helvetica,sans-serif;
    color:#17201c;
  "
>
  <div
    style="
      width:100%;
      padding:40px 16px;
      box-sizing:border-box;
    "
  >
    <div
      style="
        max-width:650px;
        margin:0 auto;
        background:#ffffff;
        border-radius:18px;
        overflow:hidden;
        border:1px solid #e5e7eb;
        box-shadow:0 12px 35px rgba(0,0,0,0.06);
      "
    >
      <div
        style="
          background:#071b13;
          padding:28px 32px;
          border-bottom:3px solid #c9a227;
        "
      >
        <div
          style="
            color:#c9a227;
            font-size:12px;
            letter-spacing:2px;
            text-transform:uppercase;
            font-weight:700;
          "
        >
          PlotVisitor
        </div>

        <h1
          style="
            margin:8px 0 0;
            color:#ffffff;
            font-size:24px;
            line-height:1.3;
          "
        >
          New Contact Inquiry
        </h1>
      </div>

      <div style="padding:32px;">
        <p
          style="
            margin:0 0 24px;
            color:#667069;
            font-size:14px;
            line-height:1.7;
          "
        >
          A new inquiry has been
          submitted through the
          PlotVisitor website contact
          form.
        </p>

        <table
          cellpadding="0"
          cellspacing="0"
          style="
            width:100%;
            border-collapse:collapse;
            font-size:14px;
          "
        >
          <tr>
            <td
              style="
                width:140px;
                padding:12px 0;
                color:#7a817d;
              "
            >
              Name
            </td>

            <td
              style="
                padding:12px 0;
                font-weight:700;
              "
            >
              ${safeName}
            </td>
          </tr>

          <tr>
            <td
              style="
                padding:12px 0;
                color:#7a817d;
              "
            >
              Email
            </td>

            <td
              style="
                padding:12px 0;
              "
            >
              <a
                href="mailto:${safeEmail}"
                style="
                  color:#0b6b48;
                  font-weight:600;
                  text-decoration:none;
                "
              >
                ${safeEmail}
              </a>
            </td>
          </tr>

          <tr>
            <td
              style="
                padding:12px 0;
                color:#7a817d;
              "
            >
              Phone
            </td>

            <td
              style="
                padding:12px 0;
                font-weight:600;
              "
            >
              ${safePhone}
            </td>
          </tr>

          <tr>
            <td
              style="
                padding:12px 0;
                color:#7a817d;
              "
            >
              Inquiry Type
            </td>

            <td
              style="
                padding:12px 0;
                font-weight:600;
              "
            >
              ${safeInquiryType}
            </td>
          </tr>

          <tr>
            <td
              style="
                padding:12px 0;
                color:#7a817d;
              "
            >
              Subject
            </td>

            <td
              style="
                padding:12px 0;
                font-weight:600;
              "
            >
              ${safeSubject}
            </td>
          </tr>
        </table>

        <div
          style="
            margin-top:26px;
            padding:22px;
            border-radius:14px;
            background:#f7f8f7;
            border:1px solid #e8ebe9;
          "
        >
          <div
            style="
              margin-bottom:10px;
              color:#7a817d;
              text-transform:uppercase;
              letter-spacing:1px;
              font-size:11px;
              font-weight:700;
            "
          >
            Message
          </div>

          <div
            style="
              color:#262e2a;
              font-size:15px;
              line-height:1.8;
            "
          >
            ${safeMessage}
          </div>
        </div>

        <div
          style="
            margin-top:28px;
            text-align:center;
          "
        >
          <a
            href="mailto:${safeEmail}"
            style="
              display:inline-block;
              background:#c9a227;
              color:#101510;
              padding:13px 24px;
              border-radius:10px;
              font-weight:700;
              text-decoration:none;
            "
          >
            Reply to ${safeName}
          </a>
        </div>
      </div>

      <div
        style="
          padding:18px 32px;
          background:#f7f8f7;
          border-top:1px solid #e8ebe9;
          text-align:center;
          color:#8a918d;
          font-size:12px;
        "
      >
        PlotVisitor Website Contact Form
      </div>
    </div>
  </div>
</body>
</html>
        `,
      })

    if (result.error) {
      console.error(
        "CONTACT API: Resend rejected email:",
        result.error
      )

      return NextResponse.json(
        {
          success: false,
          message:
            result.error.message ||
            "Email provider rejected the request.",
        },
        {
          status: 500,
        }
      )
    }

    console.log(
      "CONTACT API: Email sent successfully:",
      result.data?.id
    )

    return NextResponse.json(
      {
        success: true,
        message:
          "Thank you! Your message has been sent successfully.",
        id: result.data?.id,
      },
      {
        status: 200,
      }
    )
  } catch (error) {
    console.error(
      "CONTACT API: Unexpected server error:",
      error
    )

    return NextResponse.json(
      {
        success: false,
        message:
          error instanceof Error
            ? error.message
            : "Something went wrong while sending your message.",
      },
      {
        status: 500,
      }
    )
  }
}