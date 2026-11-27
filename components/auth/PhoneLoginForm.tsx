"use client"

import { useRef, useState } from "react"
import { useRouter } from "next/navigation"
import type { ConfirmationResult, RecaptchaVerifier } from "firebase/auth"
import { createPhoneRecaptcha, sendPhoneLoginCode } from "@/lib/firebase/auth"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"

export default function PhoneLoginForm() {
  const router = useRouter()
  const [phone, setPhone] = useState("")
  const [code, setCode] = useState("")
  const [message, setMessage] = useState("")
  const [busy, setBusy] = useState(false)
  const [codeSent, setCodeSent] = useState(false)
  const confirmation = useRef<ConfirmationResult | null>(null)
  const verifier = useRef<RecaptchaVerifier | null>(null)

  async function sendCode() {
    const digits = phone.replace(/\D/g, "").replace(/^0/, "")
    if (!/^3\d{9}$/.test(digits)) return setMessage("Enter a valid Pakistan mobile number.")
    try {
      setBusy(true); setMessage(""); setCodeSent(false)
      verifier.current?.clear()
      verifier.current = createPhoneRecaptcha("phone-recaptcha")
      confirmation.current = await sendPhoneLoginCode(`+92${digits}`, verifier.current)
      setCodeSent(true)
      setMessage("Verification code sent.")
    } catch (error) { console.error(error); setMessage("Unable to send code. Make sure Phone sign-in is enabled in Firebase Authentication.") }
    finally { setBusy(false) }
  }

  async function verifyCode() {
    if (!confirmation.current || code.trim().length < 6) return setMessage("Enter the verification code.")
    try { setBusy(true); await confirmation.current.confirm(code.trim()); router.push("/portal/properties") }
    catch (error) { console.error(error); setMessage("Invalid or expired verification code.") }
    finally { setBusy(false) }
  }

  return <div className="flex flex-col gap-4">
    <div id="phone-recaptcha" />
    <div className="flex overflow-hidden rounded-md border border-input"><span className="grid place-items-center border-r px-3 text-sm">+92</span><Input className="border-0" value={phone} onChange={(e) => setPhone(e.target.value.replace(/\D/g, "").slice(0, 10))} placeholder="3XX XXXXXXX" /></div>
    {codeSent && <Input inputMode="numeric" value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))} placeholder="6-digit verification code" />}
    {message && <p className="text-sm text-muted-foreground">{message}</p>}
    <Button type="button" disabled={busy} onClick={() => void (codeSent ? verifyCode() : sendCode())}>{codeSent ? "Verify & Log In" : "Send Login Code"}</Button>
  </div>
}
