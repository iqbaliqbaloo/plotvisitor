import { NextResponse, type NextRequest } from "next/server";

export const runtime = "nodejs";
const MAX_CV_BYTES = 5 * 1024 * 1024;
const MAX_REQUEST_BYTES = 6 * 1024 * 1024;
const roles = new Set(["Web Developer", "App Developer", "Video Editor", "Graphic Designer"]);
const attempts = new Map<string, { count: number; expires: number }>();

function safeError(message: string, status: number) {
  return NextResponse.json({ message }, { status });
}

function validFileSignature(file: Uint8Array, ext: string) {
  if (ext === "pdf") return file.length >= 5 && String.fromCharCode(...file.subarray(0, 5)) === "%PDF-";
  if (ext === "docx") return file.length >= 4 && file[0] === 0x50 && file[1] === 0x4b && file[2] === 0x03 && file[3] === 0x04;
  if (ext === "doc") return file.length >= 8 && [0xd0,0xcf,0x11,0xe0,0xa1,0xb1,0x1a,0xe1].every((n, i) => file[i] === n);
  return false;
}

export async function POST(request: NextRequest) {
  const origin = request.headers.get("origin");
  if (origin && origin !== request.nextUrl.origin) return safeError("Invalid request origin.", 403);
  const declaredBytes = Number(request.headers.get("content-length") || "0");
  if (declaredBytes > MAX_REQUEST_BYTES) return safeError("Upload is too large.", 413);

  const apiKey = process.env.RESEND_API_KEY;
  const recipient = process.env.CAREERS_TO_EMAIL;
  const sender = process.env.CAREERS_FROM_EMAIL;
  if (!apiKey || !recipient || !sender) {
    return safeError("Applications are not enabled yet. Please contact PlotVisitor support.", 503);
  }

  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  const now = Date.now();
  // Best-effort process-local limit. Add distributed rate limiting/CAPTCHA for production scaling.
  const existing = attempts.get(ip);
  if (existing && existing.expires > now && existing.count >= 5) return safeError("Too many applications. Try again later.", 429);
  if (attempts.size > 2000) attempts.clear();

  let form: FormData;
  try { form = await request.formData(); } catch { return safeError("Invalid application data.", 400); }
  if (String(form.get("website") || "").trim()) return safeError("Invalid application data.", 400);
  const name = String(form.get("fullName") || "").trim();
  const email = String(form.get("email") || "").trim();
  const mobile = String(form.get("mobile") || "").replace(/[\s-]/g, "").trim();
  const position = String(form.get("position") || "").trim();
  const cv = form.get("cv");
  if (!name || name.length > 100 || /[\r\n]/.test(name) ||
      email.length > 180 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
      !/^0?3\d{9}$/.test(mobile) || !roles.has(position) || !(cv instanceof File) ||
      cv.size === 0 || cv.size > MAX_CV_BYTES) {
    return safeError("Please check your details and CV file.", 400);
  }
  const ext = cv.name.split(".").pop()?.toLowerCase() || "";
  const supported = new Map([
    ["pdf", "application/pdf"],
    ["doc", "application/msword"],
    ["docx", "application/vnd.openxmlformats-officedocument.wordprocessingml.document"],
  ]);
  if (!supported.has(ext) || cv.name.length > 160) return safeError("CV must be a PDF, DOC or DOCX file.", 400);
  const bytes = new Uint8Array(await cv.arrayBuffer());
  if (!validFileSignature(bytes, ext)) return safeError("This CV file format is not valid.", 400);
  const encoded = Buffer.from(bytes).toString("base64");
  const safeFilename = `cv-${position.toLowerCase().replace(/[^a-z]+/g,"-")}.${ext}`;
  const plainText = [
    "New PlotVisitor career application",
    `Position: ${position}`,
    `Applicant: ${name}`,
    `Email: ${email}`,
    `Mobile (Pakistan +92): ${mobile.replace(/^0/, "")}`,
    "CV attached. Handle applicant data securely.",
  ].join("\n");

  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: sender,
        to: [recipient],
        reply_to: email,
        subject: `PlotVisitor Careers: ${position} application`,
        text: plainText,
        attachments: [{ filename: safeFilename, content: encoded, content_type: supported.get(ext) }],
      }),
      signal: AbortSignal.timeout(15000),
    });
    if (!response.ok) {
      console.error("Career application delivery failed:", response.status);
      return safeError("Application could not be delivered. Please try again later.", 502);
    }
    attempts.set(ip, { count: existing && existing.expires > now ? existing.count + 1 : 1, expires: existing && existing.expires > now ? existing.expires : now + 3600000 });
    return NextResponse.json({ message: "Application submitted successfully." });
  } catch {
    return safeError("Unable to submit your application right now.", 502);
  }
}
