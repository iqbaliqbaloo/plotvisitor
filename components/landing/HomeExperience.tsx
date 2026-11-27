import Image from "next/image"

const playUrl =
  "https://play.google.com/store/apps/details?id=com.plot.visitor"

const appleUrl =
  "https://apps.apple.com/pk/app/plot-visitor/id6772947934"

function StoreBadges() {
  return (
    <div className="pv-cta-reference-stores flex flex-wrap justify-center gap-2 lg:justify-center 2xl:justify-end">
      <a
        href={appleUrl}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="PlotVisitor App Store"
        className="flex h-[54px] items-center gap-2 rounded-lg bg-black px-4 text-white shadow-md transition hover:-translate-y-0.5"
      >
        <Image src="/appstore.png" alt="" width={27} height={27} />
        <span className="text-left">
          <span className="block text-[9px] leading-3">
            Download on the
          </span>
          <strong className="block text-[18px] leading-5">
            App Store
          </strong>
        </span>
      </a>

      <a
        href={playUrl}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="PlotVisitor Google Play"
        className="flex h-[54px] items-center gap-2 rounded-lg bg-black px-4 text-white shadow-md transition hover:-translate-y-0.5"
      >
        <Image src="/playstore.png" alt="" width={27} height={27} />
        <span className="text-left">
          <span className="block text-[9px] leading-3">
            GET IT ON
          </span>
          <strong className="block text-[18px] leading-5">
            Google Play
          </strong>
        </span>
      </a>
    </div>
  )
}

function AngledPhone() {
  return (
    <div className="pv-cta-mobile-stage pv-cta-phone-stage relative mx-auto h-[330px] w-full overflow-hidden sm:h-[410px] lg:h-[425px] lg:overflow-visible">

      {/* Existing mobile presentation remains unchanged */}
      <div
        className="pv-cta-mobile-phone absolute left-[44%] top-[58px] h-[600px] w-[310px] overflow-hidden rounded-[45px] border-[7px] border-[#242930] bg-[#242930] shadow-[17px_22px_32px_rgba(6,20,39,0.23)] sm:left-[45%] sm:top-[45px] lg:hidden"
        style={{ transformOrigin: "center center" }}
      >
        <div className="relative h-full overflow-hidden rounded-[37px] bg-white">
          <Image
            src="/plotvisitor-mobile-preview.png"
            alt="PlotVisitor mobile property search interface"
            fill
            sizes="310px"
            className="object-cover object-top"
          />
        </div>
      </div>

      {/* Desktop: adjusted projected phone position */}
      <div
        className="pv-cta-phone-projection absolute hidden h-[720px] w-[350px] overflow-hidden rounded-[40px] border-[6px] border-[#282D33] bg-[#282D33] shadow-[16px_23px_35px_rgba(13,25,37,0.20)] lg:block"
        style={{
          left: "8%",
          top: "58%",
          transform: "matrix(0.62, -0.37, 0.61, 0.35, 0, 0)",
          transformOrigin: "top left",
        }}
      >
        <div className="relative h-full w-full overflow-hidden rounded-[34px] bg-white">
          <Image
            src="/plotvisitor-mobile-preview.png"
            alt="Angled PlotVisitor mobile homepage preview"
            fill
            sizes="350px"
            className="object-cover object-top"
          />
        </div>
      </div>

    </div>
  )
}
export default function HomeExperience() {
  return (
    <section
      id="download"
      aria-labelledby="plotvisitor-app-title"
      className="pv-cta-section relative overflow-hidden bg-white"
    >
      <div className="pv-cta-inner relative isolate overflow-hidden bg-white">
        <svg
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 -z-10 h-[65%] w-full text-[#E9F0F2] opacity-[0.04]"
          viewBox="0 0 1600 360"
          preserveAspectRatio="xMidYMax slice"
        >
          <g fill="currentColor">
            <path d="M0 360V210h55v-55h40v55h45v150zM150 360V235h55v-85h55v85h55v125zM330 360V170l22-64 22 64v190z" />
            <path d="M1160 360V250h70v-60h55v60h65v110zM1380 360V190h70v-45h40v45h70v170z" />
          </g>
          <path
            d="M0 359H1600"
            stroke="#E2E9EE"
            strokeWidth="2"
          />
        </svg>

        <div className="mx-auto grid w-full max-w-[1920px] grid-cols-1 items-center gap-3 px-5 pt-0 sm:px-8 lg:min-h-[500px] lg:grid-cols-[25%_50%_25%] pv-cta-grid lg:gap-0 lg:px-12 lg:pt-0">
          <div className="relative z-10 text-center lg:pr-4 lg:text-left">
            <h2
              id="plotvisitor-app-title"
              className="text-[30px] font-extrabold leading-tight tracking-tight text-[#0B2444] sm:text-[38px] lg:text-[clamp(27px,2.6vw,49px)]"
            >
              Get the{" "}
              <span className="text-[#D5A01A]">
                PlotVisitor
              </span>{" "}
              App
            </h2>
            <p className="mx-auto mt-4 max-w-[470px] text-[17px] font-medium leading-relaxed text-[#263344] sm:text-[20px] lg:mx-0 lg:text-[clamp(17px,1.4vw,23px)]">
              Buy and Rent Property faster and better using our app.
            </p>
          </div>

          <div className="relative min-w-0 self-end lg:self-stretch">
            <AngledPhone />
          </div>

          <div className="pv-cta-reference-right relative z-10 flex flex-col items-center gap-7 pb-10 lg:items-end lg:pb-0">
            <StoreBadges />

            <div className="pv-cta-reference-qr-row flex min-w-0 flex-wrap items-center justify-center gap-4 lg:flex-col lg:gap-3 2xl:flex-row 2xl:justify-end 2xl:gap-5">
  <div className="pv-cta-reference-qr-label flex flex-col items-end gap-1">
    <p className="max-w-[210px] text-right text-[17px] font-medium leading-snug text-[#202632] lg:text-[20px]">
      Scan the QR code to
      <span className="block">visit PlotVisitor</span>
    </p>

    <svg
      aria-hidden="true"
      viewBox="0 0 95 42"
      className="mr-1 h-9 w-20 text-[#D5A01A]"
      fill="none"
    >
      <path
        d="M6 3C9 25 31 36 79 34"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      <path
        d="M68 26L81 34L68 41"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  </div>

  <a
    href="https://plotvisitor.com/"
    target="_blank"
    rel="noopener noreferrer"
    aria-label="Open PlotVisitor website from QR code"
    className="pv-cta-reference-qr-link shrink-0 rounded-md bg-white p-1.5 transition-transform hover:scale-105"
  >
    <Image
      src="/plotvisitor-website-qr.png"
      alt="QR code linking to plotvisitor.com"
      width={132}
      height={132}
      className="h-[116px] w-[116px] object-contain lg:h-[132px] lg:w-[132px]"
    />
  </a>
</div>
          </div>
        </div>
      </div>

      {/* PV_CTA_EDGE_FIT_DESKTOP_V1: responsive phone projection; rotation matrix unchanged */}
      <style>{`
        @media (min-width: 1024px) {
          .pv-cta-section, .pv-cta-inner { overflow: visible; }
          .pv-cta-section { z-index: 1; }
          .pv-cta-grid {
            min-height: max(500px, calc(29.1vw - 8px));
          }
          .pv-cta-phone-stage {
            container-type: inline-size;
            height: 100%;
            overflow: visible;
          }
          .pv-cta-phone-projection {
            /* Original 350:720 aspect ratio. Original rotation matrix is untouched. */
            width: calc(53.3374cqw - 4.267px);
            height: calc(109.722cqw - 8.778px);
            left: 4px !important;
            /* The lower projected corner sits 24px below the CTA/above the footer. */
            top: calc(100% - 20.927px - 38.4027cqw) !important;
            z-index: 15;
          }
        }
      `}</style>
      {/* PV_CTA_REFERENCE_RIGHT_PANEL_V1: reference-style desktop download area, no phone changes */}
      <style>{`
        @media (min-width: 1024px) {
          .pv-cta-reference-right {
            min-width: 0;
            width: 100%;
            align-items: stretch;
            gap: 24px;
            padding-left: clamp(4px, 0.65vw, 12px);
            padding-right: 0;
          }
          .pv-cta-reference-stores {
            display: grid;
            grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
            gap: clamp(5px, 0.6vw, 10px);
            align-items: stretch;
            width: 100%;
          }
          .pv-cta-reference-stores > a {
            min-width: 0;
            height: clamp(42px, 4vw, 54px);
            width: 100%;
            padding-inline: clamp(4px, 0.6vw, 11px);
            gap: clamp(3px, 0.4vw, 8px);
            justify-content: center;
            border-radius: 8px;
          }
          .pv-cta-reference-stores > a img {
            width: clamp(13px, 1.4vw, 24px);
            height: clamp(13px, 1.4vw, 24px);
            object-fit: contain;
            flex: none;
          }
          .pv-cta-reference-stores > a span { min-width: 0; }
          .pv-cta-reference-stores > a span span {
            font-size: clamp(7px, 0.65vw, 9px);
            line-height: 1.15;
            white-space: nowrap;
          }
          .pv-cta-reference-stores > a strong {
            font-size: clamp(10px, 1.12vw, 17px);
            line-height: 1.2;
            white-space: nowrap;
          }
          .pv-cta-reference-qr-row {
            display: grid;
            grid-template-columns: minmax(0, 1fr) minmax(88px, 43%);
            column-gap: clamp(5px, 0.6vw, 12px);
            width: 100%;
            align-items: center;
            justify-content: stretch;
          }
          .pv-cta-reference-qr-label {
            min-width: 0;
            align-items: flex-end;
            text-align: right;
          }
          .pv-cta-reference-qr-label p {
            max-width: 100%;
            font-size: clamp(12px, 1.12vw, 18px);
            line-height: 1.35;
          }
          .pv-cta-reference-qr-label svg {
            width: clamp(36px, 5vw, 72px);
            height: clamp(20px, 2.5vw, 32px);
            margin-right: 0;
            color: #202632;
          }
          .pv-cta-reference-qr-link {
            width: 100%;
            min-width: 0;
            padding: 4px;
            justify-self: end;
          }
          .pv-cta-reference-qr-link img {
            width: 100%;
            max-width: 132px;
            height: auto;
            aspect-ratio: 1;
            object-fit: contain;
          }
        }
      `}</style>
      {/* PV_CTA_MOBILE_VISIBLE_V2: centered full preview, desktop layout untouched */}
      <style>{`
        @media (max-width: 1023px) {
          .pv-cta-mobile-stage {
            height: 425px;
            overflow: hidden;
            width: 100%;
          }
          .pv-cta-mobile-phone {
            left: 50% !important;
            top: 50% !important;
            transform-origin: center center !important;
            transform: translate(-50%, -50%) rotate(-42deg) scale(0.60) !important;
          }
        }
        @media (max-width: 359px) {
          .pv-cta-mobile-stage { height: 305px; }
          .pv-cta-mobile-phone { transform: translate(-50%, -50%) rotate(-42deg) scale(0.40) !important; }
        }
        @media (min-width: 360px) and (max-width: 399px) {
          .pv-cta-mobile-stage { height: 360px; }
          .pv-cta-mobile-phone { transform: translate(-50%, -50%) rotate(-42deg) scale(0.49) !important; }
        }
        @media (min-width: 400px) and (max-width: 479px) {
          .pv-cta-mobile-stage { height: 400px; }
          .pv-cta-mobile-phone { transform: translate(-50%, -50%) rotate(-42deg) scale(0.55) !important; }
        }
        @media (min-width: 480px) and (max-width: 639px) {
          .pv-cta-mobile-stage { height: 485px; }
          .pv-cta-mobile-phone { transform: translate(-50%, -50%) rotate(-42deg) scale(0.68) !important; }
        }
        @media (min-width: 640px) and (max-width: 767px) {
          .pv-cta-mobile-stage { height: 535px; }
          .pv-cta-mobile-phone { transform: translate(-50%, -50%) rotate(-42deg) scale(0.77) !important; }
        }
        @media (min-width: 768px) and (max-width: 1023px) {
          .pv-cta-mobile-stage { height: 615px; }
          .pv-cta-mobile-phone { transform: translate(-50%, -50%) rotate(-42deg) scale(0.89) !important; }
        }
      `}</style>
      {/* Reserved for approved partners. Intentionally blank. */}
      <div
        aria-label="Future partner section"
        className="min-h-0 border-t border-[#EFF2F5] bg-white"
      />
    </section>
  )
}

