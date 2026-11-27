import type { Metadata } from "next"
import Container from "@/components/shared/Container"

export const metadata: Metadata = {
  title: "Terms & Conditions | PlotVisitor",
  description: "The terms that govern your use of the PlotVisitor app and website.",
}

type Item = { heading: string; body: string }
type Section = { id: string; title: string; intro?: string[]; items?: Item[]; bullets?: string[] }

const contents = [
  "Definitions",
  "General Terms",
  "Paid Postings",
  "Posting Agents",
  "No Spam Policy",
  "Limitation of Liability",
  "Indemnity",
  "Property",
  "Call Recordings / Brokers",
  "Ad Services Package",
  "General",
  "Contact Information",
  "Disclaimer",
]

const sections: Section[] = [
  {
    id: "definitions",
    title: "1. Definitions",
    items: [
      { heading: "1.1 “Account”", body: "A registered user profile created within the Plot Visitor mobile application." },
      { heading: "1.2 “Agent”", body: "A real estate broker, consultant, property dealer, or authorized representative posting or managing property listings through the Application." },
      { heading: "1.3 “Application”", body: "The Plot Visitor mobile application and associated digital services." },
      { heading: "1.4 “Buyer”", body: "Any user searching for, viewing, purchasing, renting, leasing, or investing in properties using the Application." },
      { heading: "1.5 “Client”", body: "Any individual, agency, company, developer, builder, or entity using paid services, advertisements, subscriptions, or listings offered by Plot Visitor." },
      { heading: "1.6 “Content”", body: "All text, graphics, images, videos, logos, descriptions, comments, advertisements, and materials available within the Application." },
      { heading: "1.7 “Listing”", body: "Any property advertisement, project detail, plot information, or real estate offering published within the Application." },
      { heading: "1.8 “Paid Services”", body: "Any subscription package, premium feature, paid listing, promotional campaign, or advertisement service offered by Plot Visitor." },
      { heading: "1.9 “Property”", body: "Any residential, commercial, industrial, agricultural, rental, or investment real estate asset listed within the Application." },
      { heading: "1.10 “Seller”", body: "Any individual or entity offering property for sale, rent, lease, or investment." },
      { heading: "1.11 “Subscription”", body: "A recurring or fixed-duration paid plan providing access to premium features and services." },
      { heading: "1.12 “User”", body: "Any person or entity accessing or using the Plot Visitor mobile application." },
      { heading: "1.13 “Verification”", body: "Any process performed by Plot Visitor to validate user identity, ownership, documents, or property details." },
    ],
  },
  {
    id: "general-terms",
    title: "2. General Terms",
    items: [
      { heading: "2.1 Eligibility", body: "Users must be at least 18 years old and legally capable of entering into binding agreements." },
      { heading: "2.2 Acceptance of Terms", body: "By using the Application, users acknowledge that they have read, understood, and accepted these Terms." },
      { heading: "2.3 Account Registration", body: "Users may be required to create an account to access certain features." },
      { heading: "2.4 Accurate Information", body: "Users agree to provide accurate, complete, and updated information." },
      { heading: "2.5 Account Responsibility", body: "Users are responsible for maintaining account confidentiality and all activities conducted through their accounts." },
      { heading: "2.6 Unauthorized Access", body: "Users must immediately notify Plot Visitor regarding any unauthorized account access." },
      { heading: "2.7 Service Availability", body: "Plot Visitor may modify, suspend, or discontinue any service or feature without prior notice." },
      { heading: "2.8 Compliance with Laws", body: "Users agree to comply with all applicable laws and real estate regulations." },
      { heading: "2.9 Updates to Terms", body: "Plot Visitor reserves the right to update or revise these Terms at any time." },
    ],
  },
  {
    id: "paid-postings",
    title: "3. Paid Postings",
    items: [
      { heading: "3.1 Paid Listings", body: "Users may purchase paid property listings for enhanced visibility." },
      { heading: "3.2 Subscription Packages", body: "Plot Visitor may offer different subscription plans and promotional packages." },
      { heading: "3.3 Payment Obligations", body: "Users agree to pay all charges associated with selected services." },
      { heading: "3.4 Non-Refundable Payments", body: "Unless otherwise stated, all payments are non-refundable." },
      { heading: "3.5 Listing Approval", body: "Plot Visitor reserves the right to approve, reject, edit, suspend, or remove listings." },
      { heading: "3.6 Expiry of Listings", body: "Listings may automatically expire after the subscription or listing duration ends." },
      { heading: "3.7 Fraudulent Listings", body: "Fake, misleading, duplicate, or deceptive listings are strictly prohibited." },
    ],
  },
  {
    id: "posting-agents",
    title: "4. Posting Agents",
    items: [
      { heading: "4.1 Agent Responsibilities", body: "Agents must ensure that all information and property details are accurate." },
      { heading: "4.2 Authorization", body: "Agents must have authorization from property owners before posting listings." },
      { heading: "4.3 Professional Conduct", body: "Agents must maintain professional and ethical conduct." },
      { heading: "4.4 Misrepresentation", body: "False claims, manipulated images, or misleading information are prohibited." },
      { heading: "4.5 Verification", body: "Plot Visitor may request identity verification or business documents." },
      { heading: "4.6 Suspension Rights", body: "Accounts involved in suspicious or fraudulent activity may be suspended or terminated." },
    ],
  },
  {
    id: "no-spam-policy",
    title: "5. No Spam Policy",
    items: [
      { heading: "5.1 Prohibited Activities", body: "Users shall not send spam, unsolicited advertisements, or unauthorized promotional content." },
      { heading: "5.2 Misuse of Information", body: "Users may not misuse phone numbers, emails, or personal data obtained through listings." },
      { heading: "5.3 Automated Access", body: "Bots, scrapers, crawlers, or automated systems may not access the Application without authorization." },
      { heading: "5.4 Fraudulent Activities", body: "Phishing, scams, impersonation, and fraudulent practices are strictly prohibited." },
      { heading: "5.5 Enforcement", body: "Plot Visitor may suspend or permanently ban violators." },
    ],
  },
  {
    id: "limitation-of-liability",
    title: "6. Limitation of Liability",
    items: [
      { heading: "6.1 Marketplace Platform", body: "Plot Visitor acts solely as an online real estate marketplace platform." },
      { heading: "6.2 No Property Guarantee", body: "Plot Visitor does not guarantee the authenticity, ownership, legality, or accuracy of listings." },
      { heading: "6.3 User Responsibility", body: "Users are responsible for conducting independent due diligence." },
      { heading: "6.4 Financial Losses", body: "Plot Visitor shall not be liable for losses, damages, or disputes arising from transactions." },
      { heading: "6.5 Technical Interruptions", body: "Plot Visitor is not liable for downtime, interruptions, or technical failures." },
      { heading: "6.6 Third-Party Services", body: "Plot Visitor is not responsible for payment gateways, telecom services, or external providers." },
      { heading: "6.7 Maximum Liability", body: "The total liability of Plot Visitor shall not exceed the amount paid for the relevant service." },
    ],
  },
  {
    id: "indemnity",
    title: "7. Indemnity",
    intro: ["Users agree to indemnify and hold harmless Plot Visitor from claims, liabilities, losses, damages, expenses, or legal costs arising from:"],
    bullets: [
      "Violation of these Terms",
      "Fraudulent activities",
      "Misuse of the Application",
      "Property disputes",
      "Infringement of intellectual property rights",
    ],
  },
  {
    id: "property",
    title: "8. Property",
    items: [
      { heading: "8.1 Property Information", body: "Users are responsible for ensuring that property details are accurate and updated." },
      { heading: "8.2 Ownership Verification", body: "Plot Visitor may request ownership documents or authorization proof." },
      { heading: "8.3 Illegal Properties", body: "Illegal, disputed, or unauthorized properties are prohibited." },
      { heading: "8.4 Property Images", body: "Users must upload genuine property-related images." },
      { heading: "8.5 Duplicate Listings", body: "Duplicate or repetitive listings may be removed." },
    ],
  },
  {
    id: "call-recordings-brokers",
    title: "9. Call Recordings / Brokers",
    items: [
      { heading: "9.1 Communication Monitoring", body: "Calls, chats, and communications may be monitored or recorded for quality assurance and fraud prevention." },
      { heading: "9.2 User Consent", body: "By using the Application, users consent to communication monitoring where permitted by law." },
      { heading: "9.3 Broker Responsibility", body: "Brokers and Agents are solely responsible for their commitments and representations." },
    ],
  },
  {
    id: "ad-services-package",
    title: "10. Ad Services Package",
    items: [
      { heading: "10.1 Advertising Services", body: "Plot Visitor may provide sponsored listings, advertisements, promotional campaigns, and subscription-based visibility services." },
      { heading: "10.2 Advertisement Approval", body: "Plot Visitor reserves the right to approve, reject, or remove advertisements." },
      { heading: "10.3 Prohibited Advertisements", body: "Advertisements containing illegal, offensive, false, or misleading information are prohibited." },
      { heading: "10.4 Performance Disclaimer", body: "Plot Visitor does not guarantee leads, sales, or conversions from advertisements." },
    ],
  },
  {
    id: "general",
    title: "11. General",
    items: [
      { heading: "11.1 Intellectual Property Rights", body: "All Application content, trademarks, logos, designs, software, and materials are owned by Plot Visitor or its licensors." },
      { heading: "11.2 Restricted Use", body: "Users may not reproduce, copy, distribute, or exploit Application content without written permission." },
      { heading: "11.3 Privacy Policy", body: "Use of the Application is also governed by the Plot Visitor Privacy Policy." },
      { heading: "11.4 Termination", body: "Plot Visitor may suspend or terminate accounts violating these Terms." },
      { heading: "11.5 Governing Law", body: "These Terms shall be governed by the laws of Pakistan." },
      { heading: "11.6 Jurisdiction", body: "Any disputes shall be subject to the exclusive jurisdiction of the courts of Pakistan." },
    ],
  },
]

export default function TermsConditionsPage() {
  return (
    <main className="w-full py-16 md:py-20">
      <Container>
        <div className="mx-auto flex w-full max-w-3xl flex-col gap-10">
          <div className="flex flex-col gap-2">
            <h1 className="text-4xl font-bold text-foreground md:text-5xl">
              Terms &amp; Conditions
            </h1>
            <p className="text-sm text-muted-foreground">
              Effective Date: 18-May-2026 &nbsp;&middot;&nbsp; Last Updated: 18-May-2026
            </p>
          </div>

          <div className="flex flex-col gap-3 text-sm leading-relaxed text-muted-foreground">
            <p>
              Welcome to <span className="font-semibold text-foreground">Plot Visitor</span> (&ldquo;Application&rdquo;,
              &ldquo;Platform&rdquo;, &ldquo;Company&rdquo;, &ldquo;we&rdquo;, &ldquo;our&rdquo;, or &ldquo;us&rdquo;). These
              Terms &amp; Conditions (&ldquo;Terms&rdquo;) govern your access to and use of the Plot Visitor mobile
              application, subscription services, property listings, advertisements, and related real estate services.
            </p>
            <p>
              By downloading, accessing, registering, or using the Plot Visitor mobile application, you agree to comply
              with and be legally bound by these Terms.
            </p>
            <p>
              If you do not agree with any part of these Terms, you must discontinue use of the Application
              immediately.
            </p>
          </div>

          <div className="flex flex-col gap-2 rounded-xl border border-border bg-card p-6">
            <h2 className="mb-1 text-base font-bold text-foreground">Contents</h2>
            <ol className="flex flex-col gap-1.5 text-sm">
              {contents.map((label, i) => (
                <li key={label}>
                  <a
                    href={`#${sections[i]?.id ?? ""}`}
                    className="text-primary underline-offset-2 hover:underline"
                  >
                    {i + 1}. {label}
                  </a>
                </li>
              ))}
            </ol>
          </div>

          <div className="flex flex-col gap-10">
            {sections.map((section) => (
              <div key={section.id} id={section.id} className="scroll-mt-24 flex flex-col gap-4">
                <h2 className="text-xl font-bold text-foreground">{section.title}</h2>

                {section.intro?.map((p, i) => (
                  <p key={i} className="text-sm leading-relaxed text-muted-foreground">
                    {p}
                  </p>
                ))}

                {section.bullets && (
                  <ul className="list-disc pl-5 text-sm leading-relaxed text-muted-foreground">
                    {section.bullets.map((b) => (
                      <li key={b}>{b}</li>
                    ))}
                  </ul>
                )}

                {section.items && (
                  <div className="flex flex-col gap-3">
                    {section.items.map((item) => (
                      <div key={item.heading} className="flex flex-col gap-0.5">
                        <h3 className="text-sm font-semibold text-foreground">{item.heading}</h3>
                        <p className="text-sm leading-relaxed text-muted-foreground">{item.body}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}

            <div id="contact-information" className="scroll-mt-24 flex flex-col gap-3">
              <h2 className="text-xl font-bold text-foreground">12. Contact Information</h2>
              <p className="text-sm leading-relaxed text-muted-foreground">
                For any questions, concerns, complaints, or support regarding these Terms &amp; Conditions, users may
                contact Plot Visitor through the following official support channels:
              </p>
              <p className="text-sm leading-relaxed text-muted-foreground">
                <span className="font-semibold text-foreground">Email: </span>
                <a href="mailto:support@plotvisitor.com" className="text-primary hover:underline">
                  support@plotvisitor.com
                </a>
              </p>
              <p className="text-sm leading-relaxed text-muted-foreground">
                <span className="font-semibold text-foreground">Mobile: </span>
                <a href="tel:+923238408148" className="text-primary hover:underline">
                  +92-323 8408148
                </a>
              </p>
            </div>

            <div id="disclaimer" className="scroll-mt-24 flex flex-col gap-3">
              <h2 className="text-xl font-bold text-foreground">13. Disclaimer</h2>
              <p className="text-sm leading-relaxed text-muted-foreground">
                Plot Visitor is an online real estate marketplace mobile application that facilitates property
                discovery, subscriptions, listings, and related services.
              </p>
              <p className="text-sm leading-relaxed text-muted-foreground">
                Plot Visitor does not act as a property owner, broker, financial institution, or legal advisor unless
                explicitly stated.
              </p>
              <p className="text-sm leading-relaxed text-muted-foreground">
                Users are advised to independently verify all property details, ownership records, legal status,
                approvals, and documentation before entering into any transaction.
              </p>
            </div>
          </div>
        </div>
      </Container>
    </main>
  )
}
