"use client";

// PV_VISITOR_SITEMAP_V1
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  type FirebaseProperty,
  watchHomepageApprovedProperties,
} from "@/lib/firebase/properties";
import {
  type LiveBlogPost,
  type LiveNewsArticle,
  watchBlogs,
  watchNews,
} from "@/lib/firebase/content";

type Entry = {
  label: string;
  href: string;
};

const pages: Entry[] = [
  { label: "Home", href: "/" },
  { label: "About Us", href: "/about-us" },
  { label: "Contact Us", href: "/contact-us" },
  { label: "FAQs", href: "/faq" },
  { label: "How It Works", href: "/how-it-works" },
  { label: "Features", href: "/features" },
  { label: "Blogs", href: "/content/blogs" },
  { label: "News", href: "/content/news" },
  { label: "Privacy Policy", href: "/content/privacy-policy" },
  { label: "Terms & Conditions", href: "/content/terms-conditions" },
];

const propertyPages: Entry[] = [
  { label: "All Properties", href: "/portal/properties" },
  { label: "Buy Property", href: "/portal/properties/search?mode=buy" },
  { label: "Rent Property", href: "/portal/properties/search?mode=rent" },
  {
    label: "Commercial Property",
    href: "/portal/properties/search?mode=commercial",
  },
  { label: "Latest Properties", href: "/portal/properties/latest" },
  { label: "Featured Properties", href: "/portal/properties/featured" },
  { label: "Projects", href: "/portal/projects" },
  { label: "Dealers", href: "/portal/dealers" },
];

const tools: Entry[] = [
  { label: "Home Loan Calculator", href: "/tools/home-loan" },
  {
    label: "Construction Cost Calculator",
    href: "/tools/construction-cost",
  },
  { label: "Area Guide", href: "/tools/area-guide" },
  { label: "Plot Finder", href: "/tools/plot-finder" },
  { label: "Property Explorer", href: "/tools/property-explorer" },
  {
    label: "Property Comparison",
    href: "/portal/properties/compare",
  },
];

function DirectoryList({ entries }: { entries: Entry[] }) {
  return (
    <ul className="mt-5 space-y-3.5">
      {entries.map((entry) => (
        <li key={entry.href} className="flex min-w-0 items-start gap-3">
          <span
            aria-hidden="true"
            className="mt-2 h-[7px] w-[7px] shrink-0 rounded-full bg-[#C99525]"
          />
          <Link
            href={entry.href}
            className="min-w-0 break-words text-[14px] leading-6 text-[#596373] transition-colors hover:text-[#0B1F3A] hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C99525] sm:text-[15px]"
          >
            {entry.label}
          </Link>
        </li>
      ))}
    </ul>
  );
}

function DirectoryColumn({
  title,
  entries,
  children,
}: {
  title: string;
  entries: Entry[];
  children?: React.ReactNode;
}) {
  return (
    <section className="min-w-0">
      <h2 className="text-[21px] font-semibold text-[#0B1F3A]">
        {title}
      </h2>
      <div className="mt-3 h-px w-full bg-[#D5DBE3]" />
      <DirectoryList entries={entries} />
      {children}
    </section>
  );
}

function safeIdentifier(value: unknown): value is string {
  return (
    typeof value === "string" &&
    value.trim().length > 0 &&
    value.trim() !== "." &&
    value.trim() !== ".." &&
    !/[/?#\\]/.test(value)
  );
}

export default function SitemapDirectory() {
  const [properties, setProperties] = useState<FirebaseProperty[]>([]);
  const [blogs, setBlogs] = useState<LiveBlogPost[]>([]);
  const [news, setNews] = useState<LiveNewsArticle[]>([]);
  const [showCount, setShowCount] = useState(20);
  const [loading, setLoading] = useState(true);
  const [propertyError, setPropertyError] = useState(false);

  useEffect(() => {
    const stopProperties = watchHomepageApprovedProperties(
      (items) => {
        setProperties(items);
        setLoading(false);
        setPropertyError(false);
      },
      () => {
        setLoading(false);
        setPropertyError(true);
      }
    );

    const stopBlogs = watchBlogs((items) => setBlogs(items));
    const stopNews = watchNews((items) => setNews(items));

    return () => {
      stopProperties();
      stopBlogs();
      stopNews();
    };
  }, []);

  const propertyEntries = useMemo<Entry[]>(() => {
    const unique = new Map<string, Entry>();

    for (const property of properties) {
      if (property.approvalStatus?.toLowerCase() !== "approved") {
        continue;
      }

      const identifier = [
        property.slug,
        property.propertyId,
        property.id,
      ].find(safeIdentifier);

      if (!identifier) continue;

      const href =
        "/portal/properties/" +
        encodeURIComponent(identifier.trim());

      unique.set(href, {
        label: property.title?.trim() || "Property Listing",
        href,
      });
    }

    return Array.from(unique.values()).sort((a, b) =>
      a.label.localeCompare(b.label)
    );
  }, [properties]);

  const blogEntries = useMemo(
    () =>
      blogs
        .filter((item) => item.published && safeIdentifier(item.slug))
        .slice(0, 8)
        .map((item) => ({
          label: item.title,
          href: "/content/blogs/" + encodeURIComponent(item.slug),
        })),
    [blogs]
  );

  const newsEntries = useMemo(
    () =>
      news
        .filter((item) => item.published && safeIdentifier(item.slug))
        .slice(0, 8)
        .map((item) => ({
          label: item.title,
          href: "/content/news/" + encodeURIComponent(item.slug),
        })),
    [news]
  );

  return (
    <main className="min-h-[65vh] bg-white font-sans">
      <div className="mx-auto w-full max-w-[1400px] px-5 py-12 sm:px-8 sm:py-16 lg:px-14">
        <h1 className="text-[32px] font-bold tracking-tight text-[#0B1F3A] sm:text-[40px]">
          Sitemap
        </h1>

        <p className="mt-3 text-[15px] leading-7 text-[#626B78] sm:text-[17px]">
          Explore PlotVisitor pages, properties, tools and services
          from one place.
        </p>

        <div className="mt-14 grid grid-cols-1 items-start gap-x-10 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
          <DirectoryColumn title="Pages" entries={pages}>
            {newsEntries.length > 0 && (
              <div className="mt-8">
                <h3 className="text-[15px] font-semibold text-[#0B1F3A]">
                  Latest News
                </h3>
                <DirectoryList entries={newsEntries} />
              </div>
            )}
            {blogEntries.length > 0 && (
              <div className="mt-8">
                <h3 className="text-[15px] font-semibold text-[#0B1F3A]">
                  Latest Blogs
                </h3>
                <DirectoryList entries={blogEntries} />
              </div>
            )}
          </DirectoryColumn>

          <DirectoryColumn
            title="Property"
            entries={propertyPages}
          />

          <DirectoryColumn
            title="Tools & Services"
            entries={tools}
          />

          <DirectoryColumn
            title="All Properties"
            entries={propertyEntries.slice(0, showCount)}
          >
            {loading && (
              <p role="status" className="mt-5 text-sm text-slate-500">
                Loading approved properties...
              </p>
            )}

            {propertyError && (
              <p role="status" className="mt-5 text-sm text-slate-500">
                Property listings are temporarily unavailable.
              </p>
            )}

            {!loading && !propertyError && propertyEntries.length === 0 && (
              <p className="mt-5 text-sm text-slate-500">
                No approved listings available.
              </p>
            )}

            {propertyEntries.length > showCount && (
              <button
                type="button"
                onClick={() => setShowCount((count) => count + 20)}
                className="mt-6 text-sm font-semibold text-[#A87614] underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C99525]"
              >
                View More Properties
              </button>
            )}

            <Link
              href="/portal/properties"
              className="mt-6 block w-fit text-sm font-semibold text-[#0B1F3A] underline decoration-[#C99525] underline-offset-4"
            >
              View All Properties
            </Link>
          </DirectoryColumn>
        </div>
      </div>
    </main>
  );
}