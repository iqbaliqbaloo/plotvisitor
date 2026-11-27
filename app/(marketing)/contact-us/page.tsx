import type { Metadata } from "next"
import Link from "next/link"
import {
  Clock3,
  Mail,
  MessageCircleMore,
  Phone,
  ShieldCheck,
} from "lucide-react"

import ContactForm from "@/components/contact/ContactForm"
import Container from "@/components/shared/Container"
import WhatsappIcon from "@/components/shared/WhatsappIcon"

export const metadata: Metadata = {
  keywords: [
    "Contact Plot Visitor",
    "Plot Visitor support",
    "Property listing support Pakistan",
    "Real estate dealer registration",
    "Plot Visitor customer service",
  ],
  alternates: {
    canonical: "https://plotvisitor.com/contact-us",
  },
  robots: {
    index: true,
    follow: true,
  },
  openGraph: {
    title: "Contact Us | PlotVisitor",
    description: "Contact PlotVisitor for property support, dealer registration, subscriptions, partnerships, technical help and general inquiries.",
    url: "https://plotvisitor.com/contact-us",
    siteName: "Plot Visitor",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Contact Us | PlotVisitor",
    description: "Contact PlotVisitor for property support, dealer registration, subscriptions, partnerships, technical help and general inquiries.",
  },
  title: "Contact Us | PlotVisitor",
  description:
    "Contact PlotVisitor for property support, dealer registration, subscriptions, partnerships, technical help and general inquiries.",
}

const contactMethods = [
  {
    label: "Email Us",
    value: "support@plotvisitor.com",
    description: "For general inquiries and support",
    href: "mailto:support@plotvisitor.com",
    icon: Mail,
  },
  {
    label: "Call Us",
    value: "+92 329 7675682",
    description: "Speak directly with our team",
    href: "tel:+923297675682",
    icon: Phone,
  },
  {
    label: "WhatsApp",
    value: "+92 329 7675682",
    description: "Message us for quick assistance",
    href: "https://wa.me/923297675682",
    icon: WhatsappIcon,
  },
]

const supportPoints = [
  {
    icon: Clock3,
    title: "Quick Response",
    description:
      "Our team aims to respond to every genuine inquiry as quickly as possible.",
  },
  {
    icon: ShieldCheck,
    title: "Secure Communication",
    description:
      "Your contact details are used only to respond to your inquiry.",
  },
  {
    icon: MessageCircleMore,
    title: "Direct Support",
    description:
      "Get help with listings, subscriptions, dealers, accounts and more.",
  },
]

export default function ContactUsPage() {
  return (
    <main className="w-full overflow-hidden">
      {/* HERO */}
      <section className="relative bg-[#071b13] py-6 text-white md:py-5">
        <div className="pointer-events-none absolute left-1/2 top-0 size-[500px] -translate-x-1/2 rounded-full bg-gold/10 blur-[120px]" />

        <Container>
          <div className="relative mx-auto max-w-3xl text-center">
            <span className="inline-flex rounded-full border border-gold/30 bg-gold/10 px-4 py-1.5 text-xs font-bold uppercase tracking-[0.18em] text-gold">
              Contact PlotVisitor
            </span>

            <h1 className="mt-6 text-4xl font-bold tracking-tight sm:text-5xl md:text-6xl">
              We&apos;re here to help.
            </h1>

            <p className="mx-auto mt-5 max-w-2xl text-sm leading-7 text-white/65 sm:text-base">
              Have a question about a property, your account,
              dealer registration, subscription, partnership
              or the PlotVisitor platform? Send us a message
              and our team will get back to you.
            </p>
          </div>
        </Container>
      </section>

      {/* CONTACT */}
      <section className="bg-background pt-4 pb-3 md:pt-5 md:pb-4">
        <Container>
          <div className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr] xl:gap-14">
            {/* LEFT SIDE */}
            <div>
              <span className="text-xs font-bold uppercase tracking-[0.18em] text-gold">
                Get in touch
              </span>

              <h2 className="mt-2 max-w-md text-2xl font-bold tracking-tight text-foreground md:text-3xl">
                Talk to the PlotVisitor team
              </h2>

              <p className="mt-2 max-w-md text-sm leading-6 text-muted-foreground">
                Choose whichever contact method is most
                convenient for you. For detailed inquiries,
                use the message form.
              </p>

              <div className="mt-4 space-y-3">
                {contactMethods.map((method) => {
                  const Icon = method.icon

                  return (
                    <Link
                      key={method.label}
                      href={method.href}
                      target={
                        method.href.startsWith("http")
                          ? "_blank"
                          : undefined
                      }
                      rel={
                        method.href.startsWith("http")
                          ? "noopener noreferrer"
                          : undefined
                      }
                      className="group flex items-center gap-4 rounded-2xl border border-border bg-card p-4 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-gold/50 hover:shadow-lg"
                    >
                      <div className="flex size-12 shrink-0 items-center justify-center rounded-xl border border-gold/30 bg-gold/10">
                        <Icon className="size-5 text-gold" />
                      </div>

                      <div>
                        <p className="text-sm font-bold text-foreground">
                          {method.label}
                        </p>

                        <p className="mt-1 text-sm font-semibold text-foreground/80 transition-colors group-hover:text-gold">
                          {method.value}
                        </p>

                        <p className="mt-1 text-xs text-muted-foreground">
                          {method.description}
                        </p>
                      </div>
                    </Link>
                  )
                })}
              </div>

              <div className="mt-8 rounded-2xl border border-border bg-muted/30 p-5">
                <p className="text-sm font-bold text-foreground">
                  Need detailed assistance?
                </p>

                <p className="mt-2 text-xs leading-6 text-muted-foreground">
                  Use the form to explain your issue in detail.
                  Our support team will receive your message by
                  email.
                </p>
              </div>
            </div>

            {/* FORM */}
            <ContactForm />
          </div>
        </Container>
      </section>

      {/* BOTTOM */}
      <section className="border-y border-border bg-muted/25 pt-3 pb-8 md:pt-4 md:pb-10">
        <Container>
          <div className="grid gap-5 md:grid-cols-3">
            {supportPoints.map((point) => {
              const Icon = point.icon

              return (
                <div
                  key={point.title}
                  className="rounded-2xl border border-border bg-card p-6"
                >
                  <div className="mb-4 flex size-11 items-center justify-center rounded-xl border border-gold/30 bg-gold/10">
                    <Icon className="size-5 text-gold" />
                  </div>

                  <h3 className="font-bold text-foreground">
                    {point.title}
                  </h3>

                  <p className="mt-2 text-sm leading-6 text-muted-foreground">
                    {point.description}
                  </p>
                </div>
              )
            })}
          </div>
        </Container>
      </section>
    </main>
  )
}

