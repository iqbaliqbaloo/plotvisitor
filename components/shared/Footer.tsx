/* PV_GLOBAL_SPEED_S1_FOOTER */
import Image from "next/image"
import Link from "next/link"
import { Mail, Phone } from "lucide-react"

import Container from "./Container"
import WhatsappIcon from "./WhatsappIcon"
import NewsletterSignup from "./NewsletterSignup"

const ANDROID_URL =
  "https://play.google.com/store/apps/details?id=com.plot.visitor"

const IOS_URL =
  "https://apps.apple.com/pk/app/plot-visitor/id6772947934"

const quickLinks = [
  { label: "How It Works", href: "/how-it-works" },
  { label: "Features", href: "/features" },
  { label: "Blogs", href: "/content/blogs" },
  { label: "News", href: "/content/news" },
  { label: "FAQ", href: "/faq" },
  { label: "Contact Us", href: "/contact-us" },
  { label: "About Us", href: "/about-us" },
  { label: "Careers", href: "/careers" },
  { label: "Sitemap", href: "/sitemap" },
]

const serviceLinks = [
  { label: "Buy Property", href: "/portal/properties/search?mode=buy" },
  { label: "Rent Property", href: "/portal/properties/search?mode=rent" },
  { label: "Add Property", href: "/portal/account/my-listings/add" },
  { label: "Projects", href: "/portal/projects" },
  { label: "Find Dealers", href: "/portal/dealers" },
  { label: "Property Comparison", href: "/portal/properties/compare" },
  { label: "Property Tools", href: "/tools" },
]
const legalLinks = [
  {
    label: "Terms & Conditions",
    href: "/content/terms-conditions",
  },
  {
    label: "Privacy Policy",
    href: "/content/privacy-policy",
  },
]

const storeLinks = [
  {
    href: IOS_URL,
    icon: "/appstore.png",
    eyebrow: "Download on the",
    title: "App Store",
  },
  {
    href: ANDROID_URL,
    icon: "/playstore.png",
    eyebrow: "GET IT ON",
    title: "Google Play",
  },
]

const socialLinks = [
  {
    label: "LinkedIn",
    href: "https://www.linkedin.com/in/plot-visitor-928298410",
    path: "M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452z",
  },
  {
    label: "TikTok",
    href: "https://www.tiktok.com/@plotvisitor",
    path: "M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71z",
  },
  {
    label: "Facebook",
    href: "https://www.facebook.com/share/19NXVTzbi1/",
    path: "M9.101 23.691v-7.98H6.627v-3.667h2.474v-1.58c0-4.085 1.848-5.978 5.858-5.978.401 0 .955.042 1.468.103v3.325c-.38-.048-.76-.073-1.143-.073-1.838 0-2.602.697-2.602 2.502v1.554H17.1l-.55 3.667h-3.765v7.98H9.1z",
  },
  {
    label: "Instagram",
    href: "https://www.instagram.com/plotvisitorofficial",
    path: "M12 0C8.74 0 8.333.014 7.053.072 5.775.132 4.905.333 4.14.63 3.35.936 2.68 1.347 2.014 2.014S.935 3.35.63 4.14C.333 4.905.131 5.775.072 7.053.014 8.333 0 8.74 0 12s.014 3.667.072 4.947c.06 1.277.261 2.148.558 2.913.306.788.717 1.459 1.384 2.126.667.666 1.336 1.079 2.126 1.384.766.296 1.636.499 2.913.558C8.333 23.986 8.74 24 12 24s3.667-.014 4.947-.072c1.277-.06 2.148-.262 2.913-.558.788-.306 1.459-.718 2.126-1.384.666-.667 1.079-1.335 1.384-2.126.296-.765.499-1.636.558-2.913C23.986 15.667 24 15.26 24 12s-.014-3.667-.072-4.947c-.06-1.277-.262-2.149-.558-2.913-.306-.789-.718-1.459-1.384-2.126C21.319 1.347 20.651.935 19.86.63c-.765-.297-1.636-.499-2.913-.558C15.667.014 15.26 0 12 0zm0 5.838A6.162 6.162 0 1 0 12 18.162 6.162 6.162 0 0 0 12 5.838zm0 10.162a4 4 0 1 1 0-8 4 4 0 0 1 0 8z",
  },
  {
    label: "YouTube",
    href: "https://www.youtube.com/@PlotVisitor",
    path: "M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z",
  },
]

const footerLink =
  "group relative inline-flex w-fit max-w-full py-1 text-[15px] leading-7 text-white/90 transition-colors duration-200 hover:text-[#F0C65C] active:scale-[0.97] focus-visible:text-[#F0C65C] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#F0C65C] after:absolute after:bottom-0 after:left-0 after:h-[2px] after:w-full after:origin-left after:scale-x-0 after:bg-[#F0C65C] after:transition-transform after:duration-200 hover:after:scale-x-100 focus-visible:after:scale-x-100 motion-reduce:transition-none motion-reduce:after:transition-none"

function FooterHeading({ children }: { children: React.ReactNode }) {
  return (
    <div className="mb-5">
      <h2 className="text-[20px] font-bold leading-7 tracking-tight text-white">
        {children}
      </h2>
      <span
        aria-hidden="true"
        className="mt-2.5 block h-[3px] w-12 rounded-full bg-[#D5A52A]"
      />
    </div>
  )
}

const Footer = () => {
  return (
    <footer
      aria-label="Website footer"
      className="relative isolate overflow-hidden bg-[#071831] font-sans text-white"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_50%_50%,#102b50_0%,#0a1e3e_45%,#06132a_100%)]"
      />

      <Container>
        <div className="pb-14 pt-16 lg:pb-20 lg:pt-20">

          <div className="grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-8 sm:gap-y-12 lg:grid-cols-[1.45fr_0.95fr_1.1fr_0.8fr_1.65fr] lg:gap-x-9 xl:gap-x-12">

            {/* BRAND AND CONTACT */}
            <section className="col-span-2 min-w-0 sm:col-span-1">
              <Link
                href="/"
                aria-label="PlotVisitor homepage"
                className="inline-block rounded-md transition-transform duration-200 hover:scale-[1.02] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D5A52A] motion-reduce:transition-none bg-transparent"
              >
                <Image
                  src="/pv-logo-footer-transparent.png"
                  alt="PlotVisitor official logo"
                  width={240}
                  height={175}
                  className="h-auto w-[185px] object-contain sm:w-[205px] lg:w-[220px]"
                />
              </Link>

              <p className="mt-5 max-w-[300px] text-[16px] leading-7 text-[#d7deeb]">
                Verified plots and properties, from trusted dealers near you.
              </p>

              
              <NewsletterSignup />
            </section>

            {/* QUICK LINKS */}
            <nav aria-label="Footer quick links">
              <FooterHeading>Quick Links</FooterHeading>
              <ul className="space-y-1">
                {quickLinks.map((link) => (
                  <li key={link.label}>
                    <Link href={link.href} prefetch={false} className={footerLink}>
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>

            {/* OUR SERVICES */}
            <nav aria-label="Footer services">
              <FooterHeading>Our Services</FooterHeading>
              <ul className="space-y-1">
                {serviceLinks.map((link) => (
                  <li key={link.label}>
                    <Link href={link.href} prefetch={false} className={footerLink}>
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>

            {/* LEGAL */}
            <nav aria-label="Footer legal links">
              <FooterHeading>Legal</FooterHeading>
              <ul className="space-y-1">
                {legalLinks.map((link) => (
                  <li key={link.label}>
                    <Link href={link.href} prefetch={false} className={footerLink}>
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>

            {/* CONNECT */}
            <section className="col-span-2 min-w-0 lg:col-span-1">
              <FooterHeading>Connect</FooterHeading>
              <address className="mt-5 flex flex-col gap-3 not-italic">
  <a
    href="mailto:support@plotvisitor.com"
    className="group flex min-w-0 items-center gap-3 text-[14px] leading-6 text-white/90 transition-colors hover:text-[#F0C65C]"
  >
    <Mail aria-hidden="true" className="h-5 w-5 shrink-0 text-[#D5A52A]" />
    <span className="min-w-0 break-all">support@plotvisitor.com</span>
  </a>

  <a
    href="tel:+923297675682"
    className="group flex items-center gap-3 text-[14px] leading-6 text-white/90 transition-colors hover:text-[#F0C65C]"
  >
    <Phone aria-hidden="true" className="h-5 w-5 shrink-0 text-[#D5A52A]" />
    <span>+92 329 7675682</span>
  </a>

  <a
    href="https://wa.me/923297675682"
    target="_blank"
    rel="noopener noreferrer"
    className="group flex items-center gap-3 text-[14px] leading-6 text-white/90 transition-colors hover:text-[#F0C65C]"
  >
    <WhatsappIcon className="h-5 w-5 shrink-0 text-[#D5A52A]" />
    <span>+92 329 7675682</span>
  </a>
</address>

              <h3 className="mb-3 mt-6 text-center text-[18px] font-semibold text-white lg:text-left">
                Follow Us
              </h3>
              <span aria-hidden="true" className="mx-auto mb-4 block h-[3px] w-12 rounded-full bg-[#D5A52A] lg:mx-0" />

              <div className="flex flex-wrap items-center justify-center gap-2.5 lg:justify-start">
                {socialLinks.map((social) => (
                  <a
                    key={social.label}
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={social.label}
                    title={social.label}
                    className="group inline-flex size-10 items-center justify-center rounded-lg border border-white/5 bg-white/10 text-white shadow-sm transition-[background-color,border-color,box-shadow,color,transform] duration-200 hover:border-[#D5A52A]/80 hover:bg-[#D5A52A]/15 hover:text-[#F0C65C] hover:shadow-[0_0_16px_rgba(237,182,78,0.25)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D5A52A] active:translate-y-0 active:scale-95 motion-reduce:transform-none motion-reduce:transition-none"
                  >
                    <svg
                      viewBox="0 0 24 24"
                      fill="currentColor"
                      aria-hidden="true"
                      className="size-[21px]"
                    >
                      <path d={social.path} />
                    </svg>
                  </a>
                ))}
              </div>

              <p className="mt-8 text-center text-[15px] text-[#d8deea] lg:text-left">
                Download the app
              </p>

              <div className="mt-4 flex flex-wrap justify-center gap-3 lg:justify-start">
                {storeLinks.map((store) => (
                  <a
                    key={store.href}
                    href={store.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Open PlotVisitor on ${store.title}`}
                    className="group flex h-[65px] w-[200px] max-w-full min-w-0 flex-none items-center justify-center gap-2 overflow-hidden rounded-xl border border-[#e8b755] bg-[#060d19]/70 px-3 shadow-sm transition-[transform,box-shadow,background-color] duration-200 hover:bg-[#101b2d] hover:shadow-[0_8px_22px_rgba(237,182,78,.18)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#e8b755] active:translate-y-0 active:scale-[0.97] motion-reduce:transform-none motion-reduce:transition-none"
                  >
                    <Image
                      src={store.icon}
                      alt=""
                      width={37}
                      height={37}
                      className="size-[30px] shrink-0 object-contain"
                    />

                    <span className="flex min-w-0 flex-col leading-tight">
                      <span className="whitespace-nowrap text-[10px] leading-4 text-white/85">
                        {store.eyebrow}
                      </span>
                      <span className="whitespace-nowrap text-[19px] font-semibold leading-6 tracking-tight text-white sm:text-[20px]">
                        {store.title}
                      </span>
                    </span>
                  </a>
                ))}
              </div>
            </section>
          </div>

          {/* CONTINUOUS GOLDEN LIGHT DIVIDER */}
          <div
            aria-hidden="true"
            className="pv-footer-light-line mt-14 lg:mt-16"
          >
            <span className="pv-footer-light-line__beam" />
          </div>

          {/* COPYRIGHT AND DISCLAIMER */}
          <div className="relative mt-7 min-h-[85px] lg:pr-[200px]">
            <p className="text-[13px] leading-7 text-[#d1d8e5] sm:text-[14px]">
              PlotVisitor connects property buyers, sellers, and registered dealers. All property transactions are agreed directly between the respective parties.
            </p>

            <p className="mt-4 text-[13px] text-white/90 sm:text-[14px]">
              {"\u00A9"} {new Date().getFullYear()} PlotVisitor. All rights reserved.
            </p>

            <svg
              aria-hidden="true"
              className="pointer-events-none absolute bottom-0 right-0 hidden h-[75px] w-[190px] text-[#e5ab47] lg:block"
              viewBox="0 0 190 75"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
            >
              <path d="M2 70H188M42 70V43l19-10 19 10v27M79 70V26l14-11 14 11v44M109 70V44h19v26M130 70V55h19v15M42 43v27M61 33v37M93 15v55" />
              <path d="M5 71Q95 62 185 71" strokeWidth="1" />
            </svg>
          </div>
        </div>
      </Container>
    </footer>
  )
}

export default Footer