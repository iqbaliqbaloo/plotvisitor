import type { Metadata } from "next"
import Container from "@/components/shared/Container"

export const metadata: Metadata = {
  title: "Privacy Policy | PlotVisitor",
  description: "How PlotVisitor collects, uses, and protects your information across our app and website.",
}

type Item = { heading: string; body?: string; bullets?: string[] }
type Section = { id: string; title: string; intro?: string[]; items?: Item[]; bullets?: string[]; outro?: string[] }

const contents = [
  "Information We Collect",
  "How We Use Your Information",
  "Cookies & Tracking Technologies",
  "Information Sharing & Disclosure",
  "Data Security",
  "Data Retention",
  "User Rights",
  "Third-party Services",
  "Children’s Privacy",
  "Call Recordings & Communications",
  "Advertisements & Marketing",
  "Changes to This Privacy Policy",
  "Disclaimer",
  "Contact Information",
  "User Consent",
]

const sections: Section[] = [
  {
    id: "information-we-collect",
    title: "1. Information We Collect",
    items: [
      {
        heading: "1.1 Personal Information",
        bullets: ["Full Name", "Phone Number", "Email Address", "CNIC / National ID", "Company Name", "Billing Information", "Profile Image", "Property Ownership Documents"],
      },
      {
        heading: "1.2 Account Information",
        bullets: ["Username", "Password", "Login Activity", "Device Information", "App Preferences"],
      },
      {
        heading: "1.3 Property Listing Information",
        body: "When posting properties, users may provide:",
        bullets: ["Property Title", "Property Description", "Property Images & Videos", "Property Location", "Property Price", "Plot Size & Features", "Ownership Information"],
      },
      {
        heading: "1.4 Payment Information",
        body: "For subscriptions and paid services, we may collect:",
        bullets: ["Transaction Details", "Payment Records", "Invoice Information", "Billing Details"],
      },
      {
        heading: "1.5 Automatically Collected Information",
        bullets: ["IP Address", "Device Information", "Operating System", "App Usage Data", "Geographic Location", "Log Files", "Cookies & Tracking Data"],
      },
      {
        heading: "1.6 Communication Information",
        bullets: ["Customer Support Requests", "Calls & Recordings", "Chat Messages", "Emails", "Feedback & Reviews"],
      },
    ],
  },
  {
    id: "how-we-use-your-information",
    title: "2. How We Use Your Information",
    items: [
      { heading: "2.1 Service Delivery", body: "To provide property listings, subscriptions, advertisements, and related services." },
      { heading: "2.2 Account Management", body: "To create, verify, manage, and secure user accounts." },
      { heading: "2.3 Customer Support", body: "To respond to inquiries, complaints, and technical issues." },
      { heading: "2.4 Payment Processing", body: "To process subscriptions, invoices, and payments." },
      { heading: "2.5 Verification & Security", body: "To detect fraud, prevent abuse, and maintain Application security." },
      { heading: "2.6 Marketing & Promotions", body: "To send property alerts, promotional notifications, and offers." },
      { heading: "2.7 Personalization", body: "To improve user experience and display relevant property recommendations." },
      { heading: "2.8 Legal Compliance", body: "To comply with applicable laws and regulatory requirements." },
    ],
  },
  {
    id: "cookies-tracking-technologies",
    title: "3. Cookies & Tracking Technologies",
    items: [
      { heading: "3.1 Cookies Usage", body: "Plot Visitor may use cookies and similar technologies to improve user experience." },
      {
        heading: "3.2 Purpose of Cookies",
        body: "Cookies may be used to:",
        bullets: ["Remember login sessions", "Store user preferences", "Analyze application usage", "Improve application performance", "Display personalized advertisements"],
      },
      { heading: "3.3 Cookie Control", body: "Users may disable cookies through device settings, though some features may not function properly." },
    ],
  },
  {
    id: "information-sharing-disclosure",
    title: "4. Information Sharing & Disclosure",
    items: [
      {
        heading: "4.1 Service Providers",
        body: "We may share information with trusted third-party service providers including:",
        bullets: ["Payment Gateways", "Cloud Providers", "Analytics Services", "SMS & Email Services", "Customer Support Tools"],
      },
      { heading: "4.2 Public Listings", body: "Information included in property listings may be visible to other users." },
      { heading: "4.3 Legal Requirements", body: "We may disclose information when required by law or government authorities." },
      { heading: "4.4 Business Transfers", body: "User information may be transferred during mergers, acquisitions, or restructuring." },
    ],
  },
  {
    id: "data-security",
    title: "5. Data Security",
    items: [
      { heading: "5.1 Security Measures", body: "Plot Visitor implements reasonable technical and organizational security measures." },
      { heading: "5.2 Encryption", body: "Sensitive information may be encrypted during storage and transmission." },
      { heading: "5.3 Restricted Access", body: "Access to personal information is limited to authorized personnel only." },
      { heading: "5.4 No Absolute Guarantee", body: "No digital platform can guarantee complete security of data." },
    ],
  },
  {
    id: "data-retention",
    title: "6. Data Retention",
    intro: ["We retain user information for as long as necessary to:"],
    bullets: ["Provide services", "Maintain records", "Resolve disputes", "Comply with legal obligations"],
    outro: ["Users may request deletion of accounts subject to operational and legal requirements."],
  },
  {
    id: "user-rights",
    title: "7. User Rights",
    intro: ["Users may have the following rights:"],
    items: [
      { heading: "7.1 Access Rights", body: "Request access to personal information." },
      { heading: "7.2 Correction Rights", body: "Request correction of inaccurate information." },
      { heading: "7.3 Deletion Rights", body: "Request deletion of personal data where applicable." },
      { heading: "7.4 Marketing Preferences", body: "Unsubscribe from promotional communications." },
      { heading: "7.5 Account Management", body: "Update account information through profile settings." },
    ],
  },
  {
    id: "third-party-services",
    title: "8. Third-Party Services",
    intro: [
      "The Application may contain integrations or links to third-party services.",
      "Plot Visitor is not responsible for the privacy practices of external providers.",
      "Users are encouraged to review third-party privacy policies.",
    ],
  },
  {
    id: "childrens-privacy",
    title: "9. Children’s Privacy",
    intro: [
      "Plot Visitor services are not intended for individuals under 18 years of age.",
      "We do not knowingly collect personal information from minors.",
    ],
  },
  {
    id: "call-recordings-communications",
    title: "10. Call Recordings & Communications",
    intro: ["Calls, chats, and communications may be monitored or recorded for:"],
    bullets: ["Quality Assurance", "Fraud Prevention", "Customer Support", "Training", "Dispute Resolution"],
    outro: ["By using the Application, users consent to communication monitoring where permitted by law."],
  },
  {
    id: "advertisements-marketing",
    title: "11. Advertisements & Marketing",
    intro: ["Users may receive:"],
    bullets: ["Property Alerts", "Promotional Notifications", "Subscription Updates", "Marketing Emails & SMS"],
    outro: ["Users may opt out of promotional communications at any time."],
  },
  {
    id: "changes-to-this-privacy-policy",
    title: "12. Changes to This Privacy Policy",
    intro: [
      "Plot Visitor reserves the right to update or modify this Privacy Policy at any time.",
      "Updated versions become effective upon publication within the Application.",
    ],
  },
  {
    id: "disclaimer",
    title: "13. Disclaimer",
    intro: [
      "Plot Visitor is an online real estate marketplace mobile application and does not guarantee the legality, ownership, authenticity, or accuracy of listed properties.",
      "Users are advised to independently verify all property-related information before making financial or legal decisions.",
    ],
  },
]

export default function PrivacyPolicyPage() {
  return (
    <main className="w-full py-16 md:py-20">
      <Container>
        <div className="mx-auto flex w-full max-w-3xl flex-col gap-10">
          <div className="flex flex-col gap-2">
            <h1 className="text-4xl font-bold text-foreground md:text-5xl">Privacy Policy</h1>
            <p className="text-sm text-muted-foreground">
              Effective Date: 18-May-2026 &nbsp;&middot;&nbsp; Last Updated: 18-May-2026
            </p>
          </div>

          <div className="flex flex-col gap-3 text-sm leading-relaxed text-muted-foreground">
            <p>
              Welcome to <span className="font-semibold text-foreground">Plot Visitor</span> (&ldquo;Application&rdquo;,
              &ldquo;Platform&rdquo;, &ldquo;we&rdquo;, &ldquo;our&rdquo;, or &ldquo;us&rdquo;). Your privacy is
              important to us.
            </p>
            <p>
              This Privacy Policy explains how Plot Visitor collects, uses, stores, protects, and shares user
              information through the Plot Visitor mobile application and related subscription-based real estate
              services.
            </p>
            <p>By accessing or using the Plot Visitor mobile application, users agree to this Privacy Policy.</p>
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

                {section.outro?.map((p, i) => (
                  <p key={i} className="text-sm leading-relaxed text-muted-foreground">
                    {p}
                  </p>
                ))}

                {section.items && (
                  <div className="flex flex-col gap-3">
                    {section.items.map((item) => (
                      <div key={item.heading} className="flex flex-col gap-1">
                        <h3 className="text-sm font-semibold text-foreground">{item.heading}</h3>
                        {item.body && (
                          <p className="text-sm leading-relaxed text-muted-foreground">{item.body}</p>
                        )}
                        {item.bullets && (
                          <ul className="list-disc pl-5 text-sm leading-relaxed text-muted-foreground">
                            {item.bullets.map((b) => (
                              <li key={b}>{b}</li>
                            ))}
                          </ul>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}

            <div id="contact-information" className="scroll-mt-24 flex flex-col gap-3">
              <h2 className="text-xl font-bold text-foreground">14. Contact Information</h2>
              <p className="text-sm leading-relaxed text-muted-foreground">
                For questions regarding this Privacy Policy, users may contact Plot Visitor through official support
                channels.
              </p>
              <p className="text-sm leading-relaxed text-muted-foreground">
                <span className="font-semibold text-foreground">Support: </span>
                <a href="mailto:support@plotvisitor.com" className="text-primary hover:underline">
                  support@plotvisitor.com
                </a>
              </p>
            </div>

            <div id="user-consent" className="scroll-mt-24 flex flex-col gap-3">
              <h2 className="text-xl font-bold text-foreground">15. User Consent</h2>
              <p className="text-sm leading-relaxed text-muted-foreground">
                By downloading, registering, accessing, or using Plot Visitor, users acknowledge that they have read,
                understood, and agreed to this Privacy Policy.
              </p>
            </div>
          </div>
        </div>
      </Container>
    </main>
  )
}
