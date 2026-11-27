import type { Metadata } from "next";
import SitemapDirectory from "@/components/sitemap/SitemapDirectory";

export const metadata: Metadata = {
  title: "Sitemap | PlotVisitor",
  description:
    "Explore PlotVisitor pages, property listings, projects, dealers, tools and resources across Pakistan.",
  alternates: {
    canonical: "https://plotvisitor.com/sitemap",
  },
};

export default function SitemapPage() {
  return <SitemapDirectory />;
}