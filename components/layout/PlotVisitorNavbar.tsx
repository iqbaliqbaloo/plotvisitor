"use client";
// PV_NAVBAR_CENTER_AVATAR_V2

import {
  useEffect,
  useRef,
  useState,
  type ReactNode
} from "react";
import Link from "next/link";
import Image from "next/image";
import { AnimatePresence, LazyMotion, domAnimation, m } from "motion/react";
// PV_RESPONSIVENESS_R3
// PV_RESPONSIVENESS_R4
import { usePathname } from "next/navigation";
import {
  BedDouble,
  ChevronDown,
  ChevronRight,
  House,
  Building2,
  Map,
  Store,
  MapPin,
  Search,
  Heart,
  GitCompareArrows,
  UserRound,
  Menu,
  X,
  Newspaper,
  Smartphone,
  Calculator,
  MessageCircle,
  ArrowRight,
  LogOut,
  Settings,
  Plus,
  Bookmark
} from "lucide-react";

type Category = "House" | "Apartment" | "Plot" | "Commercial";
type Purpose = "Sale" | "Rent";
type OpenMenu = "Buy" | "Rent" | "More" | "Profile" | null;

type UserInfo = {
  name?: string | null;
  email?: string | null;
  photoURL?: string | null;
};

type RouteConfig = {
  home: string;
  properties: string;
  projects: string;
  dealers: string;
  about: string;
  blogs: string;
  news: string;
  downloadApp: string;
  compare: string;
  calculators: string;
  contact: string;
  login: string;
  profile: string;
  savedProperties: string;
  mapSearch: string;
  addProperty: string;
};

type Props = {
  logo?: ReactNode;
  user: UserInfo | null;
  routes: RouteConfig;
  onLogout?: () => void | Promise<void>;
  className?: string;
  propertySubtypes?: Record<Category, string[]>;
};

export const defaultPropertySubtypes: Record<Category, string[]> = {
  House: [
    "House",
    "Upper Portion",
    "Lower Portion",
    "Farmhouse",
    "Townhouse",
    "Villa"
  ],
  Apartment: [
    "Flat",
    "Studio Apartment",
    "Penthouse",
    "Duplex Apartment",
    "Serviced Apartment",
    "Rental Apartment Room"
  ],
  Plot: [
    "Residential Plot",
    "Commercial Plot",
    "Agricultural Land",
    "Industrial Plot",
    "Plot File"
  ],
  Commercial: [
    "Shop",
    "Office",
    "Showroom",
    "Warehouse",
    "Factory",
    "Building",
    "Plaza"
  ]
};

const cities = [
  "Lahore",
  "Karachi",
  "Islamabad",
  "Rawalpindi",
  "Peshawar",
  "Multan"
];

const categoryIcons = {
  House,
  Apartment: Building2,
  Plot: Map,
  Commercial: Store
};

function allowedTypes(
  category: Category,
  purpose: Purpose,
  source: Record<Category, string[]>
) {
  const subtypes = source[category] || [];

  if (purpose === "Sale") {
    return subtypes.filter(
      item => item !== "Rental Apartment Room"
    );
  }

  if (category === "Plot") return [];

  return subtypes.filter(
    item => item !== "Plot File"
  );
}

function searchUrl(
  base: string,
  purpose: Purpose,
  category?: string,
  subtype?: string,
  city?: string
) {
  const params = new URLSearchParams();
  params.set("purpose", purpose);

  if (category) params.set("propertyType", category);
  if (subtype) params.set("propertySubtype", subtype);
  if (city) params.set("city", city);

  const searchBase = base.replace(/\/portal\/properties\/?$/, "/portal/properties/search")
  return `${searchBase}${searchBase.includes("?") ? "&" : "?"}${params.toString()}`
}

function NavbarLink({
  href,
  children,
  active,
  onClick,
  className
}: {
  href: string;
  children: ReactNode;
  active?: boolean;
  onClick?: () => void;
  className?: string;
}) {
  return (
    <Link
      href={href}
      onClick={onClick}
      className={
        "relative h-11 items-center rounded-xl px-3 text-sm font-medium transition-[background-color,border-color,color,box-shadow] duration-200 ease-out hover:shadow-sm " +
        (className ?? "inline-flex") + " " +
        (active
          ? "bg-white font-semibold text-[#102B4D] shadow-sm"
          : "text-[#52627A] hover:bg-white hover:text-[#102B4D]")
      }
    >
      {children}
      {active && (
        <span className="absolute bottom-1.5 left-4 right-4 h-0.5 rounded-full bg-[#D5A52A]" />
      )}
    </Link>
  );
}

export default function PlotVisitorNavbar({
  logo,
  user,
  routes,
  onLogout,
  className = "",
  propertySubtypes = defaultPropertySubtypes
}: Props) {
  const pathname = usePathname();
  const [open, setOpen] = useState<OpenMenu>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [category, setCategory] = useState<Category>("House");
  const [mobileCategory, setMobileCategory] = useState<Category | null>(null);
  const [selectedCity, setSelectedCity] = useState("");
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const profileRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open || open === "Profile") return;

    function closeOnEscape(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(null);
    }

    document.addEventListener("keydown", closeOnEscape);
    return () => document.removeEventListener("keydown", closeOnEscape);
  }, [open]);

  const purpose: Purpose = open === "Rent" ? "Rent" : "Sale";
  const categories: Category[] =
    purpose === "Sale"
      ? ["House", "Apartment", "Plot", "Commercial"]
      : ["House", "Apartment", "Commercial"];

  const types = allowedTypes(category, purpose, propertySubtypes);

  function cancelClose() {
    if (closeTimer.current) {
      clearTimeout(closeTimer.current);
      closeTimer.current = null;
    }
  }

  function showMenu(menu: OpenMenu) {
    cancelClose();
    if (menu === "Rent" || menu === "Buy") {
      setCategory("House");
      setSelectedCity("");
    }
    setOpen(menu);
  }

  function delayClose() {
    if (mobileOpen) return;
    cancelClose();
    closeTimer.current = setTimeout(() => setOpen(null), 170);
  }

  useEffect(() => {
    return () => {
      if (closeTimer.current) clearTimeout(closeTimer.current);
    };
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setOpen(null);
      setMobileOpen(false);
    }, 0);
    return () => window.clearTimeout(timer);
  }, [pathname]);

  useEffect(() => {
    if (open !== "Profile") return;

    function handleOutsideClick(event: PointerEvent) {
      if (
        profileRef.current &&
        !profileRef.current.contains(event.target as Node)
      ) {
        setOpen(null);
      }
    }

    function handleEscape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(null);
      }
    }

    document.addEventListener("pointerdown", handleOutsideClick);
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("pointerdown", handleOutsideClick);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [open]);
  // PV_MOBILE_NAV_V1: Close on Escape and prevent page scrolling under the drawer.
  useEffect(() => {
    if (!mobileOpen) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMobileOpen(false);
    };
    document.addEventListener("keydown", onEscape);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", onEscape);
    };
  }, [mobileOpen]);

  function closeMenus() {
    setOpen(null);
    setMobileOpen(false);
  }

  const moreLinks = [
    { label: "Blogs", href: routes.blogs, icon: Newspaper },
    { label: "News", href: routes.news, icon: Newspaper },
    { label: "Download App", href: routes.downloadApp, icon: Smartphone },
    { label: "Compare Properties", href: routes.compare, icon: GitCompareArrows },
    { label: "FAQs", href: "/faq", icon: MessageCircle },
    { label: "Contact Us", href: routes.contact, icon: MessageCircle }
  ];

  const waysToSearch = [
    { label: "Map Search", href: routes.mapSearch, icon: MapPin },
    { label: "Saved Properties", href: routes.savedProperties, icon: Heart },
    { label: "Compare Properties", href: routes.compare, icon: GitCompareArrows },
    { label: "Find a Dealer", href: routes.dealers, icon: Building2 }
  ];

  return (
    <LazyMotion features={domAnimation}>
    <header onMouseLeave={delayClose}
      className={`pv-mobile-site-header sticky top-0 z-50 w-full border-b border-[#E4E9F0] bg-white shadow-[0_7px_24px_rgba(16,43,77,0.08)] ${className}`}
    >
      <div className="pv-nav-single-row mx-auto flex min-h-[64px] w-full max-w-[1440px] sm:min-h-[72px] xl:min-h-[84px] items-center gap-3 px-4 sm:px-6 xl:px-8 min-[980px]:grid min-[980px]:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)]">

        {logo ? (
          <div className="flex h-14 min-w-0 shrink-0 items-center overflow-hidden sm:h-16 xl:h-[72px] [&_a]:!h-full [&_img]:!h-full [&_img]:!w-auto [&_img]:object-contain">{logo}</div>
        ) : (
          <Link href={routes.home} onClick={closeMenus}
            className="flex shrink-0 items-center gap-2"
            aria-label="Plot Visitor Home"
          >
            <span className="text-xl font-bold tracking-tight text-[#102B4D]">
              Plot <span className="text-[#D5A52A]">Visitor</span>
            </span>
          </Link>
        )}

        {/* PV_SINGLE_ROW_980_1279_V3: all navigation links in one row */}
        <nav
          aria-label="Main navigation"
          className="mx-auto hidden min-w-0 shrink items-center gap-0.5 rounded-[24px] border border-[#DFE6F0] bg-[#F7F9FC] p-1.5 shadow-sm min-[980px]:flex min-[980px]:justify-self-center"
        >
          <NavbarLink href={routes.home}
            active={pathname === routes.home}
            onClick={closeMenus}
          >
            Home
          </NavbarLink>

          {(["Buy", "Rent"] as const).map(item => (
            <button
              key={item}
              type="button"
              aria-haspopup="true"
              aria-expanded={open === item}
              onMouseEnter={() => showMenu(item)}
              onMouseLeave={delayClose}
              onFocus={() => showMenu(item)}
              onClick={() => open === item ? setOpen(null) : showMenu(item)}
              className={
                "flex h-11 items-center gap-1 rounded-xl px-3 text-sm font-medium transition-all duration-200 ease-out hover:-translate-y-px hover:shadow-sm active:scale-[0.97] " +
                (open === item
                  ? "bg-white font-semibold text-[#102B4D] shadow-sm"
                  : "text-[#52627A] hover:bg-white hover:text-[#102B4D]")
              }
            >
              {item}
              <ChevronDown
                size={15}
                className={open === item ? "rotate-180 transition" : "transition"}
              />
            </button>
          ))}

          {[
            ["Properties", routes.properties],
            ["Short Stay", "/stays"],
            ["Dealers", routes.dealers],
            ["About Us", routes.about]
          ].map(([name, href]) => (
            <NavbarLink
              key={name}
              href={href}
              active={pathname === href}
              onClick={closeMenus}
              className="inline-flex"
            >
              {name}
            </NavbarLink>
          ))}

          <button
            type="button"
            aria-haspopup="true"
            aria-expanded={open === "More"}
            onMouseEnter={() => showMenu("More")}
            onFocus={() => showMenu("More")}
            onClick={() => open === "More" ? setOpen(null) : showMenu("More")}
            className={
              "flex h-11 items-center gap-1 rounded-xl px-3 text-sm font-medium transition-all duration-200 ease-out hover:-translate-y-px hover:shadow-sm active:scale-[0.97] " +
              (open === "More"
                ? "bg-white text-[#102B4D] shadow-sm"
                : "text-[#52627A] hover:bg-white")
            }
          >
            More <ChevronDown size={15}/>
          </button>
        </nav>

        {/* PV_HEADER_LOGO_CONTAINMENT_V4 - existing account actions preserved */}
        <div className="ml-auto flex shrink-0 items-center gap-3 min-[980px]:ml-0 min-[980px]:justify-self-end xl:gap-6"><Link
            href={routes.addProperty}
            onClick={closeMenus}
            className="group hidden h-12 shrink-0 items-center justify-center gap-2 rounded-[16px] border border-[#C69A37]/50 bg-[#102B4D] px-3 xl:px-4 text-sm font-semibold text-white shadow-[0_5px_14px_rgba(16,43,77,0.17)] transition-all duration-200 ease-out hover:border-[#E0B34C] hover:bg-[#193F69] hover:shadow-[0_9px_22px_rgba(16,43,77,0.23)] active:translate-y-0 active:scale-[0.96] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D5A52A] min-[980px]:inline-flex"
          >
            <Plus size={17} aria-hidden="true" className="transition-transform duration-300 group-hover:rotate-90" />
            Add Property
          </Link>
          {user ? (
            <div ref={profileRef} className="relative flex h-11 w-11 shrink-0 items-center justify-center">
              <button
                type="button"
                aria-label="Open profile menu"
                aria-expanded={open === "Profile"}
                aria-haspopup="true"
                onClick={() => setOpen(open === "Profile" ? null : "Profile")}
                className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-full border-2 border-[#D5A338] bg-[#EDF3F9] text-[#102B4D] shadow-sm transition-colors duration-200 hover:border-[#102B4D] hover:shadow-md"
              >
                {user.photoURL ? (
                  <img src={user.photoURL} alt="" className="block h-full w-full min-w-0 shrink-0 rounded-full object-cover"/>
                ) : (
                  <svg
  viewBox="0 0 64 64"
  aria-hidden="true"
  className="block h-full w-full"
>
  <circle cx="32" cy="32" r="32" fill="#E7EEF6" />
  <path d="M10 64c1-14 10-21 22-21s21 7 22 21" fill="#102B4D" />
  <path d="M24 44l8 11 8-11" fill="#FFFFFF" />
  <rect x="28" y="37" width="8" height="10" rx="3" fill="#D99C74" />
  <ellipse cx="32" cy="26" rx="13" ry="15" fill="#E8B38D" />
  <path
    d="M19 28c-2-16 7-23 17-21 9 1 14 9 10 22-2-4-4-8-5-13-7 7-15 7-22 12Z"
    fill="#26364F"
  />
  <circle cx="27" cy="27" r="1.1" fill="#26364F" />
  <circle cx="37" cy="27" r="1.1" fill="#26364F" />
  <path d="M28 34q4 3 8 0" fill="none" stroke="#A65F4C" strokeWidth="1.5" strokeLinecap="round" />
</svg>
                )}
              </button>

              {open === "Profile" && (
                <div className="absolute right-0 top-12 z-[70] w-56 rounded-xl border border-[#E2E8F0] bg-white p-2 shadow-xl">
                  <p className="truncate border-b px-3 py-2 text-sm font-semibold text-[#102B4D]">
                    {user.name || "My Account"}
                  </p>
                  <Link href={routes.profile} onClick={closeMenus}
                    className="flex items-center gap-2 rounded-lg p-3 text-sm hover:bg-slate-50">
                    <UserRound size={16}/> My Profile
                  </Link>
                  <Link href={routes.savedProperties} onClick={closeMenus}
                    className="flex items-center gap-2 rounded-lg p-3 text-sm hover:bg-slate-50">
                    <Bookmark size={16}/> Saved Properties
                  </Link>
                  {onLogout && (
                    <button
                      type="button"
                      onClick={() => { closeMenus(); void onLogout(); }}
                      className="flex w-full items-center gap-2 rounded-lg p-3 text-left text-sm text-red-600 hover:bg-red-50"
                    >
                      <LogOut size={16}/> Log Out
                    </button>
                  )}
                </div>
              )}
            </div>
          ) : (
            <Link
              href={routes.login}
              aria-label="Login or create an account"
              className="flex size-11 shrink-0 items-center justify-center overflow-hidden rounded-full border-2 border-[#D5A338] bg-[#EDF3F9] text-[#102B4D] shadow-sm transition-colors duration-200 hover:border-[#102B4D] hover:shadow-md"
            >
              <svg
  viewBox="0 0 64 64"
  aria-hidden="true"
  className="block h-full w-full"
>
  <circle cx="32" cy="32" r="32" fill="#E7EEF6" />
  <path d="M10 64c1-14 10-21 22-21s21 7 22 21" fill="#102B4D" />
  <path d="M24 44l8 11 8-11" fill="#FFFFFF" />
  <rect x="28" y="37" width="8" height="10" rx="3" fill="#D99C74" />
  <ellipse cx="32" cy="26" rx="13" ry="15" fill="#E8B38D" />
  <path
    d="M19 28c-2-16 7-23 17-21 9 1 14 9 10 22-2-4-4-8-5-13-7 7-15 7-22 12Z"
    fill="#26364F"
  />
  <circle cx="27" cy="27" r="1.1" fill="#26364F" />
  <circle cx="37" cy="27" r="1.1" fill="#26364F" />
  <path d="M28 34q4 3 8 0" fill="none" stroke="#A65F4C" strokeWidth="1.5" strokeLinecap="round" />
</svg>
            </Link>
          )}

          <button
            type="button"
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            onClick={() => { setMobileOpen(v => !v); setOpen(null); }}
            className="flex size-10 items-center justify-center rounded-xl border border-[#E2E8F0] text-[#102B4D] min-[980px]:hidden"
          >
            {mobileOpen ? <X size={21}/> : <Menu size={21}/>}
          </button>
        </div>
      </div>

      <style>{`
        /* PV_SINGLE_ROW_980_1279_V3 */
        @media (min-width: 980px) and (max-width: 1279px) {
          .pv-nav-single-row {
            grid-template-columns:
              120px
              minmax(0, 1fr)
              190px;
            column-gap: 8px;
          }

          .pv-nav-single-row > :first-child {
            width: 120px;
            min-width: 0;
            max-width: 120px;
          }

          .pv-nav-single-row > :first-child img {
            display: block;
            max-width: 100%;
            height: auto;
            object-fit: contain;
          }

          .pv-nav-single-row > nav[aria-label="Main navigation"] {
            min-width: 0;
            max-width: 100%;
            gap: 0;
            padding: 4px;
            white-space: nowrap;
            justify-content: center;
          }

          .pv-nav-single-row > nav[aria-label="Main navigation"] > a,
          .pv-nav-single-row > nav[aria-label="Main navigation"] > button {
            font-size: 11.5px;
            padding-inline: 6px;
            height: 40px;
            white-space: nowrap;
          }

          .pv-nav-single-row > div:last-child {
            gap: 8px;
            justify-self: end;
            min-width: 0;
          }

          .pv-nav-single-row > div:last-child > a:first-child {
            padding-inline: 8px;
            font-size: 12px;
            height: 42px;
            white-space: nowrap;
          }
        }
        @keyframes pvMegaOpen {
          from {
            opacity: 0;
            transform: translateY(-12px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        @keyframes pvDropdownOpen {
          from {
            opacity: 0;
            transform: translateY(-8px) scale(.98);
          }
          to {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }
        @media (prefers-reduced-motion: reduce) {
          .pv-mega-open, .pv-dropdown-open {
            animation: none !important;
          }
        }
      `}</style>
      {/* PV_NAV_DROPDOWN_MOTION_V1 */}
      <AnimatePresence initial={false}>
      {/* DESKTOP MEGA MENU */}
      {!mobileOpen && (open === "Buy" || open === "Rent") && (
        <m.div
          key="pv-buy-rent-mega"
          initial={{ opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{
            opacity: 0,
            y: -12,
            transition: { duration: 0.10, ease: "easeInOut" }
          }}
          transition={{
            duration: 0.15,
            ease: [0.22, 1, 0.36, 1]
          }}
          className="absolute left-0 right-0 top-full z-[60] hidden border-t border-[#E8EDF3] bg-white shadow-[0_22px_40px_rgba(16,43,77,0.13)] min-[980px]:block"
          onMouseEnter={cancelClose}
          onMouseLeave={delayClose}
        >
          <div className="mx-auto grid w-full max-w-[1600px] grid-cols-4 gap-3 px-4 py-6 xl:grid-cols-[190px_230px_170px_200px_minmax(150px,1fr)] xl:px-8 xl:py-8">

            {/* CATEGORY */}
            <div className="space-y-3">
              <h3 className="text-sm font-bold text-[#102B4D]">Category</h3>
              {categories.map(item => (
                <button key={item} type="button"
                  onMouseEnter={() => setCategory(item)}
                  onFocus={() => setCategory(item)}
                  onClick={() => setCategory(item)}
                  className={
                    "flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-left text-sm transition " +
                    (category === item
                      ? "bg-[#FBF4E6] font-semibold text-[#102B4D]"
                      : "text-slate-600 hover:bg-slate-50")
                  }
                >
                  {item}
                  <ChevronRight size={15} className="text-[#D5A52A]"/>
                </button>
              ))}
            </div>

            {/* SUBCATEGORY */}
            <div className="space-y-3">
              <h3 className="text-sm font-bold text-[#102B4D]">
                {category} Properties
              </h3>
              <div className="grid gap-1">
                {types.map(type => {
                  const Icon = categoryIcons[category];

                  return (
                    <Link
                      key={type}
                      href={searchUrl(routes.properties, purpose, category, type)}
                      onClick={closeMenus}
                      className="flex items-center gap-3 rounded-lg px-2 py-2 text-sm text-slate-600 hover:bg-[#FBF4E6] hover:text-[#102B4D]"
                    >
                      <Icon size={16} className="shrink-0 text-[#D5A52A]"/>
                      {type}
                    </Link>
                  );
                })}
                <Link
                  href={searchUrl(routes.properties, purpose, category)}
                  onClick={closeMenus}
                  className="mt-2 flex items-center gap-2 text-sm font-semibold text-[#946D19]"
                >
                  View All {category} <ArrowRight size={15}/>
                </Link>
              </div>
            </div>

            {/* CITIES */}
            <div className="space-y-3">
              <h3 className="text-sm font-bold text-[#102B4D]">
                Popular Cities
              </h3>
              {cities.map(city => (
                <Link key={city}
                  href={searchUrl(routes.properties, purpose, undefined, undefined, city)}
                  onClick={closeMenus}
                  onMouseEnter={() => setSelectedCity(city)}
                  className={
                    "block rounded-lg px-2 py-2 text-sm hover:bg-slate-50 " +
                    (selectedCity === city ? "text-[#102B4D]" : "text-slate-600")
                  }
                >
                  {city}
                </Link>
              ))}
            </div>

            {/* WAYS TO SEARCH */}
            <div className="space-y-3">
              <h3 className="text-sm font-bold text-[#102B4D]">
                Ways to Search
              </h3>
              {waysToSearch.map(item => {
                const Icon = item.icon;
                return (
                  <Link key={item.label}
                    href={item.label === "Map Search" ? searchUrl(item.href, purpose) : item.href}
                    onClick={closeMenus}
                    className="flex items-center gap-3 rounded-lg px-2 py-2.5 text-sm text-slate-600 hover:bg-[#FBF4E6] hover:text-[#102B4D]"
                  >
                    <Icon size={17} className="text-[#D5A52A]"/>
                    {item.label}
                  </Link>
                );
              })}
            </div>
          </div>

          {/* PV_MEGA_QUICKLINKS_V1 */}
<div className="border-t border-[#E8EDF3] bg-white">
  <div className="mx-auto grid w-full max-w-[1600px] grid-cols-2 gap-3 px-8 py-4 sm:grid-cols-3 xl:grid-cols-6">
    {(purpose === "Sale"
      ? [
          {
            label: "House",
            category: "House",
            icon: House,
            href: searchUrl(routes.properties, "Sale", "House")
          },
          {
            label: "Apartment",
            category: "Apartment",
            icon: Building2,
            href: searchUrl(routes.properties, "Sale", "Apartment")
          },
          {
            label: "Plot",
            category: "Plot",
            icon: Map,
            href: searchUrl(routes.properties, "Sale", "Plot")
          },
          {
            label: "Commercial",
            category: "Commercial",
            icon: Store,
            href: searchUrl(routes.properties, "Sale", "Commercial")
          },
          {
            label: "Dealer",
            category: "",
            icon: UserRound,
            href: routes.dealers
          },
          {
            label: "Projects",
            category: "",
            icon: Building2,
            href: routes.projects
          }
        ]
      : [
          {
            label: "House",
            category: "House",
            icon: House,
            href: searchUrl(routes.properties, "Rent", "House")
          },
          {
            label: "Apartment",
            category: "Apartment",
            icon: Building2,
            href: searchUrl(routes.properties, "Rent", "Apartment")
          },
          {
            label: "Commercial",
            category: "Commercial",
            icon: Store,
            href: searchUrl(routes.properties, "Rent", "Commercial")
          },
          {
            label: "Dealer",
            category: "",
            icon: UserRound,
            href: routes.dealers
          },
          {
            label: "Projects",
            category: "",
            icon: Building2,
            href: routes.projects
          }
        ]
    ).map((item) => {
      const Icon = item.icon;


      return (
        <Link
          key={item.label}
          href={item.href}
          onClick={closeMenus}
          className="group flex min-h-14 items-center justify-center gap-2.5 rounded-none border-0 bg-transparent px-3 py-3 text-sm font-semibold !text-black shadow-none transition-none hover:!text-black hover:!bg-transparent hover:shadow-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black"
        >
          <Icon
            size={20}
            aria-hidden="true"
            className="shrink-0 !text-black"
          />
          <span>{item.label}</span>
        </Link>
      );
    })}
  </div>
</div>
        </m.div>
      )}

      {/* MORE MENU */}
      {!mobileOpen && open === "More" && (
        <m.div
          key="pv-more-menu"
          initial={{ opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{
            opacity: 0,
            y: -12,
            transition: { duration: 0.10, ease: "easeInOut" }
          }}
          transition={{
            duration: 0.15,
            ease: [0.22, 1, 0.36, 1]
          }} className="absolute top-full z-[60] hidden w-72 rounded-2xl border border-[#E2E8F0] bg-white p-2 shadow-xl min-[980px]:block" style={{ right: `max(16px, calc((100vw - 1280px) / 2 + 190px))` }}>
          {moreLinks.map(item => {
            const Icon = item.icon;
            return (
              <Link key={item.label}
                href={item.href}
                target={item.label === "Download App" ? "_blank" : undefined}
                rel={item.label === "Download App" ? "noopener noreferrer" : undefined}
                onClick={closeMenus}
                className="flex items-center gap-3 rounded-lg px-3 py-3 text-sm text-[#33465F] hover:bg-[#FBF4E6]"
              >
                <Icon size={17} className="text-[#D5A52A]"/>
                {item.label}
              </Link>
            );
          })}
        </m.div>
      )}

      </AnimatePresence>
      {/* PV_MOBILE_DRAWER_V1: mobile-only animated drawer. Existing menu links and
          Buy/Rent subdivision handlers below are deliberately preserved. */}
      <AnimatePresence initial={false}>
        {mobileOpen && (
          <>
            <m.button
              type="button"
              aria-label="Close mobile navigation"
              className="fixed inset-x-0 top-0 bottom-[calc(68px+env(safe-area-inset-bottom))] z-[80] bg-[#06152A]/60 backdrop-blur-[2px] min-[980px]:hidden"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.12 }}
              onClick={() => setMobileOpen(false)}
            />
            <m.nav
              aria-label="Mobile navigation"
              aria-modal="true"
              role="dialog"
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ duration: 0.15, ease: [0.22, 1, 0.36, 1] }}
              className="fixed top-0 bottom-[calc(68px+env(safe-area-inset-bottom))] left-0 z-[90] w-[min(86vw,350px)] overflow-y-auto overscroll-contain border-r border-[#E5EAF1] bg-white pb-5 shadow-2xl min-[980px]:hidden"
            >
              <div className="border-b border-[#E8EDF2] bg-white px-4 pb-3 pt-4">
  <div className="flex items-center justify-between gap-3">
    <Link
      href={routes.home}
      onClick={closeMenus}
      aria-label="PlotVisitor home"
      className="inline-flex min-w-0 items-center"
    >
      <Image
        src="/pv-logo.png"
        alt="PlotVisitor"
        width={150}
        height={90}
        className="h-auto max-h-[62px] w-[125px] object-contain object-left"
      />
    </Link>

    <button
      type="button"
      aria-label="Close menu"
      onClick={() => setMobileOpen(false)}
      className="flex size-9 items-center justify-center rounded-full bg-[#F3F5F7] text-[#102B4D] transition-colors hover:bg-[#E7EDF4] active:scale-95"
    >
      <X size={19} />
    </button>
  </div>

  <Link
    href={user ? routes.profile : routes.login}
    onClick={closeMenus}
    className="mt-3 flex min-w-0 items-center gap-3 border-t border-[#E9EDF2] pt-3 transition-colors hover:bg-[#F8FAFC]"
  >
    <span className="flex size-11 shrink-0 items-center justify-center overflow-hidden rounded-full border border-[#DEE5EE] bg-[#F0F3F7] text-[#62738A]">
      {user?.photoURL ? (
        <Image
          src={user.photoURL}
          alt="Profile"
          width={44}
          height={44}
          unoptimized
          className="size-full object-cover"
        />
      ) : (
        <UserRound size={24} aria-hidden="true" />
      )}
    </span>

    <span className="min-w-0 flex-1">
      <span className="block truncate text-[14px] font-semibold text-[#102B4D]">
        {user?.name || "Guest"}
      </span>
      <span className="block truncate text-[11px] text-[#748195]">
        {user?.email || (user ? "View account details" : "Login / Sign up")}
      </span>
    </span>
  </Link>
</div>
<div className="border-b border-[#E9EDF2] px-4 py-3">
                <Link href={routes.addProperty} onClick={closeMenus} className="flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[#D5A52A] px-4 font-semibold text-[#0B1F3A] transition-colors hover:bg-[#E8BD5A] active:scale-[.98]">
                  <Plus size={18}/> Add Property
                </Link>
              </div>
              <div className="space-y-1 px-3 py-4">
          <Link href={routes.home} onClick={closeMenus}
            className="block rounded-xl px-3 py-3 text-sm font-semibold text-[#102B4D]">
            Home
          </Link>

          {(["Buy", "Rent"] as const).map(item => (
            <div key={item} className="rounded-xl border border-[#E8EDF3]">
              <button type="button"
                onClick={() => {
                  setOpen(open === item ? null : item);
                  setMobileCategory(null);
                }}
                className="flex w-full items-center justify-between px-4 py-3 text-sm font-semibold text-[#102B4D]"
              >
                {item}
                <ChevronDown size={16}/>
              </button>

              {open === item && (
                <div className="space-y-3 border-t p-3">
                  {(
                    item === "Buy"
                      ? ["House", "Apartment", "Plot", "Commercial"]
                      : ["House", "Apartment", "Commercial"]
                  ).map(c => {
                    const cat = c as Category;
                    return (
                      <div key={cat}>
                        <button type="button"
                          onClick={() => setMobileCategory(mobileCategory === cat ? null : cat)} aria-expanded={mobileCategory === cat}
                          className="flex w-full items-center justify-between rounded-lg bg-slate-50 p-3 text-left text-sm font-medium">
                          {cat}
                          <ChevronRight size={15}/>
                        </button>
                        {mobileCategory === cat && (
                          <div className="space-y-1 py-2 pl-3">
                            {allowedTypes(cat, item === "Buy" ? "Sale" : "Rent", propertySubtypes)
                              .map(type => (
                                <Link key={type}
                                  href={searchUrl(routes.properties, item === "Buy" ? "Sale" : "Rent", cat, type)}
                                  onClick={closeMenus}
                                  className="block rounded-lg p-2 text-sm text-slate-600 hover:bg-[#FBF4E6]">
                                  {type}
                                </Link>
                              ))}
                          </div>
                        )}
                      </div>
                    );
                  })}

                  <p className="px-2 pt-2 text-xs font-semibold text-[#102B4D]">
                    Popular Cities
                  </p>
                  <div className="grid grid-cols-2 gap-1">
                    {cities.map(city => (
                      <Link key={city}
                        href={searchUrl(routes.properties, item === "Buy" ? "Sale" : "Rent", undefined, undefined, city)}
                        onClick={closeMenus}
                        className="rounded-lg p-2 text-sm text-slate-600 hover:bg-slate-50">
                        {city}
                      </Link>
                    ))}
                  </div>

                  <p className="px-2 pt-2 text-xs font-semibold text-[#102B4D]">
                    Ways to Search
                  </p>
                  {waysToSearch.map(link => (
                    <Link key={link.label}
                      href={link.href}
                      onClick={closeMenus}
                      className="block rounded-lg p-2 text-sm text-slate-600 hover:bg-slate-50">
                      {link.label}
                    </Link>
                  ))}
                </div>
              )}
            </div>
          ))}

          {[
            ["Properties", routes.properties],
            ["Short Stay", "/stays"],
            ["Dealers", routes.dealers],
            ["About Us", routes.about]
          ].map(([name, href]) => (
            <Link key={name} href={href} onClick={closeMenus}
              className="block rounded-xl px-3 py-3 text-sm font-medium text-[#33465F] hover:bg-slate-50">
              {name}
            </Link>
          ))}

          <button type="button"
            onClick={() => setOpen(open === "More" ? null : "More")}
            className="flex w-full items-center justify-between rounded-xl px-3 py-3 text-sm font-medium text-[#33465F]">
            More <ChevronDown size={16}/>
          </button>

          {open === "More" && moreLinks.map(item => (
            <Link key={item.label} href={item.href}
              target={item.label === "Download App" ? "_blank" : undefined}
              rel={item.label === "Download App" ? "noopener noreferrer" : undefined}
              onClick={closeMenus}
              className="block rounded-lg px-5 py-2.5 text-sm text-slate-600">
              {item.label}
            </Link>
          ))}
          <div className="mt-3 border-t border-[#E8EDF2] pt-3">
            <p className="px-3 pb-2 text-[11px] font-bold uppercase tracking-widest text-[#8A97A8]">
              Explore PlotVisitor
            </p>

            {[
              { label: "Blogs", href: routes.blogs, icon: Newspaper },
              { label: "News", href: routes.news, icon: Newspaper },
              { label: "Careers", href: "/careers", icon: UserRound },
              { label: "Property Explorer", href: "/tools/property-explorer", icon: Map },
              { label: "Area Guide", href: "/tools/area-guide", icon: MapPin },
              { label: "Construction Cost", href: "/tools/construction-cost", icon: Calculator },
              { label: "Home Loan Calculator", href: "/tools/home-loan", icon: Calculator },
              { label: "Plot Finder", href: "/tools/plot-finder", icon: Search },
              { label: "FAQs", href: "/faq", icon: MessageCircle },
              { label: "Contact Us", href: routes.contact, icon: MessageCircle },
              { label: "Sitemap", href: "/sitemap", icon: Map },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.label}
                  href={item.href}
                  onClick={closeMenus}
                  className="group flex min-h-11 items-center gap-3 rounded-xl px-3 py-2 text-[13px] font-medium text-[#33465F] transition-colors hover:bg-[#F5F7FA] active:bg-[#F0F3F7]"
                >
                  <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-[#F4F6FA] text-[#102B4D] transition-colors group-hover:bg-[#FFF3D5] group-hover:text-[#B98B1B]">
                    <Icon size={17} aria-hidden="true" />
                  </span>
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </div>





          {!user && (
            <Link href={routes.login} onClick={closeMenus}
              className="block rounded-xl bg-[#102B4D] p-3 text-center text-sm font-semibold text-white">
              Login / Signup
            </Link>
          )}
              </div>
            </m.nav>
          </>
        )}
      </AnimatePresence>

      {/* PV_MOBILE_BOTTOM_NAV_V1: existing verified routes; auth rules remain on destinations. */}
      <nav aria-label="Mobile bottom navigation" className="fixed inset-x-0 bottom-0 z-[100] grid h-[calc(68px+env(safe-area-inset-bottom))] grid-cols-5 items-start border-t border-[#E3E8EF] bg-white px-2 pt-2 pb-[env(safe-area-inset-bottom)] shadow-[0_-8px_24px_rgba(11,31,58,.08)] md:hidden">
        {[
          { label: "Home", href: routes.home, icon: House },
          { label: "Search", href: "/portal/properties/search", icon: Search },
          { label: "Add", href: routes.addProperty, icon: Plus },
          { label: "Short Stay", href: "/stays", icon: BedDouble },
          { label: "Profile", href: user ? routes.profile : routes.login, icon: UserRound },
        ].map((item) => {
          const Icon = item.icon;
          const active = pathname === item.href || (item.label === "Search" && pathname.startsWith("/portal/properties/search")) || (item.label === "Short Stay" && pathname.startsWith("/stays/"));
          const add = item.label === "Add";
          return (
            <Link key={item.label} href={item.href} aria-label={item.label === "Add" ? "Add Property" : item.label} className={`flex min-w-0 flex-col items-center justify-center gap-1 text-[10px] font-semibold transition-colors active:scale-[.96] ${active ? "text-[#C39329]" : "text-[#637188] hover:text-[#0B1F3A]"}`}>
              <span className={add ? "-mt-6 flex size-[52px] items-center justify-center rounded-full border-[4px] border-white bg-[#D5A52A] text-[#0B1F3A] shadow-lg" : "flex h-7 items-center justify-center"}><Icon size={add ? 27 : 22} aria-hidden="true"/></span>
              <span className="truncate">{item.label}</span>
            </Link>
          );
        })}
      </nav>
    </header>
    </LazyMotion>
  );
}











