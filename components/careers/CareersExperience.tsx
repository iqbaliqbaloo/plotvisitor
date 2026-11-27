"use client";

import { useEffect, useRef, useState, type FormEvent, type ChangeEvent } from "react";
import Link from "next/link";
import {
  ArrowRight, ArrowUpRight, CheckCircle2, ChevronDown, Eye, FileUp,
  Lightbulb, Rocket, ShieldCheck, TrendingUp, UsersRound, X,
} from "lucide-react";

type Position = "Web Developer" | "App Developer" | "Video Editor" | "Graphic Designer";
const positions: { title: Position; department: string }[] = [
  { title: "Web Developer", department: "Web Development" },
  { title: "App Developer", department: "Mobile App Development" },
  { title: "Video Editor", department: "Media & Content" },
  { title: "Graphic Designer", department: "Creative & Design" },
];
const MAX_CV_BYTES = 5 * 1024 * 1024;
const fileTypes = ["application/pdf", "application/msword", "application/vnd.openxmlformats-officedocument.wordprocessingml.document"];
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function CareersExperience() {
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedJob, setSelectedJob] = useState<Position>("Web Developer");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [cv, setCv] = useState<File | null>(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);
  const previousFocus = useRef<HTMLElement | null>(null);
  const dialogRef = useRef<HTMLDivElement>(null);

  const openModal = (job: Position) => {
    previousFocus.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    setSelectedJob(job);
    setError("");
    setSuccess("");
    setModalOpen(true);
  };
  const closeModal = () => {
    if (submitting) return;
    setModalOpen(false);
    setError("");
    setSuccess("");
    previousFocus.current?.focus();
  };

  useEffect(() => {
    if (!modalOpen) return;
    const oldOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeButton.current?.focus();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") { event.preventDefault(); closeModal(); }
      if (event.key === "Tab" && dialogRef.current) {
        const focusable = Array.from(dialogRef.current.querySelectorAll<HTMLElement>(
          'button:not([disabled]), input:not([disabled]), select:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])'
        ));
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (!first || !last) return;
        if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
        else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => { document.body.style.overflow = oldOverflow; document.removeEventListener("keydown", onKeyDown); };
    // Modal lock and focus handling intentionally established on opening/closing.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [modalOpen, submitting]);

  useEffect(() => {
    const elements = Array.from(document.querySelectorAll<HTMLElement>("[data-careers-reveal]"));
    if (typeof IntersectionObserver === "undefined") { elements.forEach((element) => element.classList.add("is-visible")); return; }
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) { entry.target.classList.add("is-visible"); observer.unobserve(entry.target); }
      });
    }, { threshold: 0.12 });
    elements.forEach((element) => observer.observe(element));
    return () => observer.disconnect();
  }, []);

  const onFile = (event: ChangeEvent<HTMLInputElement>) => {
    const picked = event.target.files?.[0] ?? null;
    setError("");
    if (!picked) { setCv(null); return; }
    const extensionOK = /\.(pdf|doc|docx)$/i.test(picked.name);
    if (picked.size > MAX_CV_BYTES || picked.size === 0 || !extensionOK || (picked.type && !fileTypes.includes(picked.type))) {
      setCv(null);
      event.target.value = "";
      setError("Upload a PDF, DOC or DOCX file up to 5 MB.");
      return;
    }
    setCv(picked);
  };

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    setSuccess("");
    if (!name.trim() || !emailPattern.test(email.trim()) || !/^0?3\d{9}$/.test(phone.replace(/[\s-]/g, "")) || !cv) {
      setError("Enter your full name, valid email, Pakistani mobile number and CV.");
      return;
    }
    const form = new FormData();
    form.set("fullName", name.trim());
    form.set("email", email.trim());
    form.set("mobile", phone.trim());
    form.set("position", selectedJob);
    form.set("cv", cv);
    // Honeypot, not displayed to visitors.
    form.set("website", "");
    setSubmitting(true);
    try {
      const response = await fetch("/api/careers/apply", { method: "POST", body: form });
      const result: { message?: string } = await response.json();
      if (!response.ok) throw new Error(result.message || "Application could not be submitted.");
      setSuccess("Your application has been submitted successfully.");
      setName(""); setEmail(""); setPhone(""); setCv(null);
      if (fileInput.current) fileInput.current.value = "";
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to submit. Please try again.");
    } finally { setSubmitting(false); }
  };

  return (
    <main className="pv-careers-page bg-[#fafbfc] text-[#0B1F3A]">
      <style>{`
        .pv-careers-page [data-careers-reveal] { opacity:0; transform:translateY(18px); transition:opacity .58s ease,transform .58s cubic-bezier(.2,.8,.2,1); }
        .pv-careers-page [data-careers-reveal].is-visible { opacity:1; transform:translateY(0); }
        .pv-careers-page .pv-careers-hero-title { animation:pvCareerEnter .65s both; }
        .pv-careers-page .pv-careers-hero-copy { animation:pvCareerEnter .7s .12s both; }
        .pv-careers-page .pv-careers-hero-cta { animation:pvCareerEnter .7s .23s both; }
        @keyframes pvCareerEnter { from {opacity:0;transform:translateY(16px)} to {opacity:1;transform:translateY(0)} }
        .pv-careers-page .pv-careers-card {transition:transform .22s ease,box-shadow .22s ease,border-color .22s ease}
        .pv-careers-page .pv-careers-card:hover {transform:translateY(-3px);box-shadow:0 15px 34px rgba(11,31,58,.07);border-color:#e4c47f}
        .pv-careers-page .pv-careers-job {transition:background-color .18s ease,border-color .18s ease}
        .pv-careers-page .pv-careers-job:hover {background:#fffaf1;border-color:#d5a52a}
        .pv-careers-page .pv-careers-modal { animation:pvCareerModal .21s ease-out both; }
        @keyframes pvCareerModal {from {opacity:0;transform:translateY(12px) scale(.985)} to {opacity:1;transform:translateY(0) scale(1)}}
        @media (prefers-reduced-motion:reduce) { .pv-careers-page * {animation:none!important;transition:none!important} .pv-careers-page [data-careers-reveal] {opacity:1;transform:none} }
      `}</style>

      <section className="relative isolate flex min-h-[430px] items-center overflow-hidden bg-[#071831] text-white md:min-h-[520px]">
        <div className="absolute inset-0 -z-20 bg-cover bg-center" style={{ backgroundImage: "url('/images/hero-lahore-fast.webp')" }} aria-hidden="true" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-[#071831]/95 via-[#08243d]/85 to-[#071831]/30" aria-hidden="true" />
        <div className="mx-auto w-full max-w-[1280px] px-5 py-16 sm:px-8 lg:px-12">
          <p className="pv-careers-hero-title mb-4 text-xs font-bold uppercase tracking-[.2em] text-[#efbb55]">Careers at PlotVisitor</p>
          <h1 className="pv-careers-hero-title max-w-[720px] text-[36px] font-bold leading-[1.12] tracking-tight sm:text-5xl lg:text-[57px]">Build Your Career with <span className="text-[#f2bd4a]">PlotVisitor</span></h1>
          <p className="pv-careers-hero-copy mt-6 max-w-[690px] text-[15px] leading-7 text-white/90 sm:text-[17px]">Join our team and help build smarter ways to discover, buy, sell and rent property across Pakistan. Work on meaningful projects in technology, media and design.</p>
          <a href="#open-positions" className="pv-careers-hero-cta mt-8 inline-flex items-center gap-2 rounded-lg bg-[#eab84f] px-6 py-3.5 text-sm font-bold text-[#071831] transition-colors hover:bg-[#f3ca70] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white">View Openings <ArrowRight size={17} /></a>
        </div>
      </section>

      <div className="mx-auto max-w-[1280px] px-5 py-16 sm:px-8 lg:px-12 lg:py-20">
        <section aria-labelledby="careers-values-title" data-careers-reveal>
          <p className="text-xs font-bold uppercase tracking-[.2em] text-[#ad7f20]">Why PlotVisitor</p>
          <h2 id="careers-values-title" className="mt-2 text-[29px] font-bold tracking-tight sm:text-[36px]">The Pillars of Our Growth</h2>
          <div className="mt-9 grid gap-5 md:grid-cols-3">
            {[
              { label: "Innovation", description: "Work on practical solutions that make real estate discovery simpler across Pakistan.", icon: Rocket },
              { label: "Ownership", description: "Take responsibility, share your ideas and make meaningful contributions.", icon: Eye },
              { label: "Growth", description: "Learn new skills, take on challenges and build a career that moves forward.", icon: TrendingUp },
            ].map((item) => (
              <article key={item.label} className="pv-careers-card rounded-xl border border-[#e8ebef] bg-white p-7 shadow-sm sm:min-h-[220px] sm:p-8">
                <span className="inline-flex size-12 items-center justify-center rounded-lg bg-[#f9e9bd] text-[#0B1F3A]"><item.icon size={23}/></span>
                <h3 className="mt-6 text-[21px] font-semibold">{item.label}</h3>
                <p className="mt-3 text-[15px] leading-7 text-[#556172]">{item.description}</p>
              </article>
            ))}
          </div>
        </section>

        <section aria-labelledby="careers-culture-title" data-careers-reveal className="mt-16 grid items-center gap-9 lg:mt-24 lg:grid-cols-2 lg:gap-14">
          <div className="relative min-h-[310px] overflow-hidden rounded-xl bg-[#102f4b] sm:min-h-[390px]">
            <div className="absolute inset-0 bg-cover bg-center opacity-75" style={{ backgroundImage: "url('/images/hero-lahore-fast.webp')" }} aria-hidden="true" />
            <div className="absolute inset-0 bg-gradient-to-tr from-[#061a31] via-[#0b223e]/60 to-transparent" aria-hidden="true" />
            <div className="absolute bottom-7 left-7 right-7 max-w-[290px] rounded-lg border-l-4 border-[#efbb55] bg-[#071831]/90 px-5 py-4 text-lg font-semibold text-white">People. Technology. Real Estate. Together.</div>
          </div>
          <div>
            <p className="text-xs font-bold uppercase tracking-[.2em] text-[#ad7f20]">Our Team</p>
            <h2 id="careers-culture-title" className="mt-2 text-[29px] font-bold tracking-tight sm:text-[36px]">Our Work Culture</h2>
            <p className="mt-5 text-[15px] leading-7 text-[#596373]">We believe great products are built by people working together. We value practical ideas, clear communication and continuous improvement.</p>
            <div className="mt-7 space-y-5">
              {[
                { icon: UsersRound, title: "Collaboration", description: "Share ideas and build useful solutions together." },
                { icon: ShieldCheck, title: "Responsibility", description: "Take ownership of your work and the results." },
                { icon: Lightbulb, title: "Learning", description: "Develop your skills through meaningful challenges." },
              ].map((item) => (
                <div className="flex items-start gap-4" key={item.title}>
                  <span className="mt-0.5 flex size-10 shrink-0 items-center justify-center rounded-lg bg-[#fff2d7] text-[#a47721]"><item.icon size={20}/></span>
                  <div><h3 className="text-[16px] font-semibold">{item.title}</h3><p className="mt-1 text-[14px] leading-6 text-[#596373]">{item.description}</p></div>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section id="open-positions" aria-labelledby="careers-openings-title" data-careers-reveal className="mt-16 scroll-mt-24 lg:mt-24">
          <p className="text-xs font-bold uppercase tracking-[.2em] text-[#ad7f20]">Open Positions</p>
          <h2 id="careers-openings-title" className="mt-2 text-[29px] font-bold tracking-tight sm:text-[36px]">Current Openings</h2>
          <div className="mt-8 overflow-hidden border-y border-[#dfe3e9]">
            {positions.map((job) => (
              <div className="pv-careers-job flex flex-wrap items-center justify-between gap-4 border-b border-[#dfe3e9] px-2 py-5 last:border-b-0 sm:px-4" key={job.title}>
                <div><h3 className="text-[18px] font-semibold">{job.title}</h3><p className="mt-1 text-sm text-[#667181]">{job.department}</p></div>
                <button type="button" onClick={() => openModal(job.title)} className="inline-flex shrink-0 items-center gap-2 rounded-md px-3 py-2 text-[15px] font-semibold text-[#916719] transition-colors hover:bg-[#fff0cd] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#d5a52a]">Apply Now <ArrowUpRight size={17}/></button>
              </div>
            ))}
          </div>
          <p className="mt-5 text-[13px] text-[#667181]">Interested in joining PlotVisitor? Apply for the position best suited to your skills.</p>
        </section>
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-[10000] flex items-center justify-center bg-[#071831]/70 p-3 backdrop-blur-[3px] sm:p-6" onMouseDown={(event) => { if (event.target === event.currentTarget) closeModal(); }}>
          <div ref={dialogRef} role="dialog" aria-modal="true" aria-labelledby="careers-dialog-title" className="pv-careers-modal relative max-h-[min(92dvh,790px)] w-full max-w-[540px] overflow-y-auto rounded-2xl bg-white px-5 pb-6 pt-7 shadow-2xl sm:px-9 sm:pb-9 sm:pt-9">
            <button ref={closeButton} type="button" aria-label="Close application form" onClick={closeModal} disabled={submitting} className="absolute right-4 top-4 inline-flex size-9 items-center justify-center rounded-full border border-[#cdd3dc] text-[#0B1F3A] hover:bg-[#f1f3f6] disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-[#d5a52a]"><X size={20}/></button>
            <h2 id="careers-dialog-title" className="pr-9 text-[27px] font-bold leading-tight text-[#0B1F3A] sm:text-[31px]">Apply for a position</h2>
            {success ? (
              <div role="status" className="mt-8 space-y-4 text-center"><CheckCircle2 className="mx-auto text-green-700" size={40}/><p className="text-base font-semibold text-[#0B1F3A]">{success}</p><button type="button" onClick={closeModal} className="rounded-lg bg-[#0B1F3A] px-7 py-3 text-white">Close</button></div>
            ) : (
              <form onSubmit={submit} className="mt-7 space-y-3.5">
                <label className="block"><span className="sr-only">Full name</span><input required maxLength={100} autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Full name" className="w-full rounded-md border border-[#b8bfc8] bg-white px-4 py-3.5 text-[15px] text-[#0B1F3A] outline-none focus:border-[#bc8e2c] focus:ring-2 focus:ring-[#edcf88]" /></label>
                <label className="block"><span className="sr-only">Email</span><input required type="email" maxLength={180} autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email" className="w-full rounded-md border border-[#b8bfc8] bg-white px-4 py-3.5 text-[15px] text-[#0B1F3A] outline-none focus:border-[#bc8e2c] focus:ring-2 focus:ring-[#edcf88]" /></label>
                <div className="flex overflow-hidden rounded-md border border-[#b8bfc8] focus-within:border-[#bc8e2c] focus-within:ring-2 focus-within:ring-[#edcf88]"><span className="flex items-center gap-2 border-r border-[#b8bfc8] bg-[#f7f8fa] px-3 text-sm text-[#0B1F3A]">🇵🇰 +92</span><label className="min-w-0 flex-1"><span className="sr-only">WhatsApp or mobile number</span><input required inputMode="tel" autoComplete="tel-national" value={phone} onChange={(e) => setPhone(e.target.value)} maxLength={16} placeholder="WhatsApp / mobile (e.g. 3001234567)" className="w-full px-3 py-3.5 text-[14px] text-[#0B1F3A] outline-none" /></label></div>
                <label className="relative block"><span className="sr-only">Select position</span><select required value={selectedJob} onChange={(e) => setSelectedJob(e.target.value as Position)} className="w-full appearance-none rounded-md border border-[#b8bfc8] bg-white px-4 py-3.5 pr-10 text-[15px] text-[#0B1F3A] outline-none focus:border-[#bc8e2c] focus:ring-2 focus:ring-[#edcf88]">{positions.map((job) => <option value={job.title} key={job.title}>{job.title}</option>)}</select><ChevronDown aria-hidden="true" size={18} className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-[#637085]"/></label>
                <label className="flex min-h-[58px] cursor-pointer items-center gap-3 rounded-md border border-dashed border-[#afb8c4] px-4 py-3 text-[13px] text-[#5e6977] hover:bg-[#f9fafb]"><FileUp aria-hidden="true" className="shrink-0 text-[#a87a1e]" size={20}/><span className="min-w-0 break-all">{cv ? cv.name : "Upload CV (PDF, DOC, DOCX — max 5 MB)"}</span><input ref={fileInput} className="sr-only" required type="file" accept=".pdf,.doc,.docx" onChange={onFile} /></label>
                <label className="absolute -left-[9999px] top-auto"><span>Website</span><input type="text" name="website" autoComplete="off" tabIndex={-1}/></label>
                {error && <p role="alert" className="text-sm leading-6 text-red-700">{error}</p>}
                <button type="submit" disabled={submitting} className="mt-2 flex w-full items-center justify-center rounded-lg bg-[#0B1F3A] px-5 py-3.5 text-[15px] font-semibold text-white transition-colors hover:bg-[#173a63] disabled:cursor-not-allowed disabled:opacity-60">{submitting ? "Submitting..." : "Submit application"}</button>
                <p className="px-2 pt-2 text-center text-[12px] leading-5 text-[#667181]">By applying, you agree to our <Link className="text-[#a77617] underline" href="/content/terms-conditions" target="_blank">Terms & Conditions</Link> and <Link className="text-[#a77617] underline" href="/content/privacy-policy" target="_blank">Privacy Policy</Link>.</p>
              </form>
            )}
          </div>
        </div>
      )}
    </main>
  );
}
