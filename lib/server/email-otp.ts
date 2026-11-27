import {
  createHmac,
  randomInt,
  timingSafeEqual,
} from "node:crypto"

const OTP_EXPIRY_MS =
  10 * 60 * 1000

const getOtpSecret =
  () => {
    const secret =
      process.env
        .OTP_SECRET

    if (!secret) {
      throw new Error(
        "OTP_SECRET environment variable is missing."
      )
    }

    return secret
  }

export const generateEmailOtp =
  () => {
    return randomInt(100000, 1000000).toString()
  }

const createSignature = ({
  email,
  code,
  expiresAt,
}: {
  email: string
  code: string
  expiresAt: number
}) => {
  const secret =
    getOtpSecret()

  return createHmac(
    "sha256",
    secret
  )
    .update(
      `${email}:${code}:${expiresAt}`
    )
    .digest(
      "hex"
    )
}

export const createEmailOtpToken =
  ({
    email,
    code,
  }: {
    email: string
    code: string
  }) => {
    const normalizedEmail =
      email
        .trim()
        .toLowerCase()

    const expiresAt =
      Date.now() +
      OTP_EXPIRY_MS

    const signature =
      createSignature({
        email:
          normalizedEmail,

        code,

        expiresAt,
      })

    const payload =
      JSON.stringify({
        expiresAt,
        signature,
      })

    return Buffer.from(
      payload,
      "utf8"
    ).toString(
      "base64url"
    )
  }

export const verifyEmailOtpToken =
  ({
    email,
    code,
    token,
  }: {
    email: string
    code: string
    token: string
  }) => {
    try {
      const normalizedEmail =
        email
          .trim()
          .toLowerCase()

      const decoded =
        Buffer.from(
          token,
          "base64url"
        ).toString(
          "utf8"
        )

      const parsed =
        JSON.parse(
          decoded
        ) as {
          expiresAt?: unknown
          signature?: unknown
        }

      if (
        typeof parsed.expiresAt !==
          "number" ||
        typeof parsed.signature !==
          "string"
      ) {
        return false
      }

      if (
        Date.now() >
        parsed.expiresAt
      ) {
        return false
      }

      const expected =
        createSignature({
          email:
            normalizedEmail,

          code,

          expiresAt:
            parsed.expiresAt,
        })

      const receivedBuffer =
        Buffer.from(
          parsed.signature,
          "hex"
        )

      const expectedBuffer =
        Buffer.from(
          expected,
          "hex"
        )

      if (
        receivedBuffer.length !==
        expectedBuffer.length
      ) {
        return false
      }

      return timingSafeEqual(
        receivedBuffer,
        expectedBuffer
      )
    } catch {
      return false
    }
  }