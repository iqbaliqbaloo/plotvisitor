import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
    },
    sitemap: "https://plotvisitor.com/sitemap.xml",
    host: "https://plotvisitor.com",
  };
}
