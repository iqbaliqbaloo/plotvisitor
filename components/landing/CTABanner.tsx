import Image from "next/image"

import Container from "../shared/Container"

const ANDROID_URL =
  "https://play.google.com/store/apps/details?id=com.plot.visitor"

const IOS_URL =
  "https://apps.apple.com/pk/app/plot-visitor/id6772947934"

const storeLinks = [
  {
    href: IOS_URL,
    icon: "/appstore.png",
    eyebrow:
      "Download on the",
    title: "App Store",
  },
  {
    href: ANDROID_URL,
    icon: "/playstore.png",
    eyebrow: "GET IT ON",
    title: "Google Play",
  },
]

const CTABanner = () => {
  return (
    <section
      id="download"
      className="w-full scroll-mt-20 border-y border-gold/20 bg-gradient-to-r from-gold/10 via-background to-gold/20 py-14 md:py-16"
    >
      <Container>
        <div className="flex flex-col items-center justify-between gap-8 text-center lg:flex-row lg:text-left">
          <div className="max-w-2xl">
            <h2 className="text-3xl font-bold text-foreground md:text-4xl">
              Ready To Find Your
              Next Property?
            </h2>

            <p className="mt-3 text-base text-muted-foreground">
              Download PlotVisitor
              and start browsing
              verified listings
              today.
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-4 lg:justify-end">
            {storeLinks.map(
              (store) => (
                <a
                  key={
                    store.href
                  }
                  href={
                    store.href
                  }
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex min-w-44 items-center gap-3 rounded-xl bg-primary px-5 py-3 shadow-md transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg"
                >
                  <Image
                    src={
                      store.icon
                    }
                    alt=""
                    width={36}
                    height={36}
                    className="size-9 shrink-0 object-contain"
                  />

                  <span className="flex flex-col items-start leading-tight">
                    <span className="text-[10px] text-primary-foreground/70">
                      {
                        store.eyebrow
                      }
                    </span>

                    <span className="text-lg font-bold text-primary-foreground">
                      {
                        store.title
                      }
                    </span>
                  </span>
                </a>
              )
            )}
          </div>
        </div>
      </Container>
    </section>
  )
}

export default CTABanner