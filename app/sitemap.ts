import type { MetadataRoute } from "next";
import { unstable_cache } from "next/cache";
import { collection, getDocs, query, where } from "firebase/firestore";
import { firebaseDb } from "@/lib/firebase/client";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const baseUrl = "https://plotvisitor.com";

const publicRoutes = [
  "/",
  "/about-us",
  "/contact-us",
  "/faq",
  "/content/blogs",
  "/content/news",
  "/content/privacy-policy",
  "/content/terms-conditions",
  "/portal/properties",
  "/portal/projects",
  "/portal/dealers",
  "/tools/area-guide",
  "/tools/construction-cost",
  "/tools/home-loan",
  "/tools/plot-finder",
  "/tools/property-explorer",
];

const getApprovedPropertyUrls = unstable_cache(
  async (): Promise<string[]> => {
    const propertiesQuery = query(
      collection(firebaseDb, "properties"),
      where("approvalStatus", "==", "approved")
    );

    const snapshot = await getDocs(propertiesQuery);
    const urls = new Set<string>();

    for (const property of snapshot.docs) {
      const data = property.data();

      const identifier = [
        data.slug,
        data.propertyId,
        property.id,
      ].find(
        (value): value is string =>
          typeof value === "string" &&
          value.trim().length > 0
      );

      if (!identifier) continue;

      const cleanIdentifier = identifier.trim();

      if (
        cleanIdentifier === "." ||
        cleanIdentifier === ".." ||
        /[/?#\\]/.test(cleanIdentifier)
      ) {
        continue;
      }

      urls.add(
        new URL(
          "/portal/properties/" +
            encodeURIComponent(cleanIdentifier),
          baseUrl
        ).toString()
      );
    }

    return [...urls].sort();
  },
  ["plotvisitor-approved-property-sitemap-v1"],
  { revalidate: 3600 }
);

const getPublicProjectUrls = unstable_cache(
  async (): Promise<string[]> => {
    const snapshot = await getDocs(
      collection(firebaseDb, "cmsProjects")
    );

    return snapshot.docs.map((project) =>
      new URL(
        "/portal/projects/" + encodeURIComponent(project.id),
        baseUrl
      ).toString()
    );
  },
  ["plotvisitor-public-project-sitemap-v1"],
  { revalidate: 3600 }
);
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticUrls: MetadataRoute.Sitemap =
    publicRoutes.map((route) => ({
      url: new URL(route, baseUrl).toString(),
    }));

  // Do not silently return an incomplete sitemap if Firestore fails.
  const [propertyUrls, projectUrls] = await Promise.all([
    getApprovedPropertyUrls(),
    getPublicProjectUrls(),
  ]);

  const dynamicUrls: MetadataRoute.Sitemap =
    propertyUrls.map((url) => ({ url }));

  return [
    ...staticUrls,
    ...dynamicUrls,
    ...projectUrls.map((url) => ({ url })),
  ];
}

