import type { Metadata as PropertySeoMetadata } from "next";
import { getApprovedPublicProperty } from "@/lib/firebase/public-property-server";
import type {
  Metadata,
} from "next"

import FirebasePropertyDetailClient from "./FirebasePropertyDetailClient"

interface PropertyDetailPageProps {
  params: Promise<{
    slug: string
  }>
}


/* AUTO_PROPERTY_SEO_V1 */
export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>
}): Promise<PropertySeoMetadata> {
  const { slug } = await params;

  let property = null;

  try {
    property = await getApprovedPublicProperty(slug);
  } catch (error) {
    console.error("Property SEO lookup failed:", error);
  }

  // Owners can still access their existing private preview
  // through the client component, but it is not indexable.
  if (!property) {
    return {
      title: "Property Listing - Plot Visitor",
      description: "Property information on Plot Visitor.",
      robots: { index: false, follow: false },
    };
  }

  const data = property.initialData;

  const read = (value: unknown): string =>
    typeof value === "string" || typeof value === "number"
      ? String(value).trim()
      : "";

  const sizeValue = read(data.size);
  const sizeUnit = read(data.sizeUnit);
  const size = sizeValue
    ? sizeUnit && !sizeValue.toLowerCase().includes(sizeUnit.toLowerCase())
      ? sizeValue + " " + sizeUnit
      : sizeValue
    : read(data.area);

  const type =
    read(data.propertySubtype) ||
    read(data.propertyType) ||
    read(data.type) ||
    "Property";

  const purpose = read(data.purpose).toLowerCase();
  const action = /rent|rental|lease/.test(purpose)
    ? "For Rent"
    : /sale|sell|buy/.test(purpose)
      ? "For Sale"
      : "";

  const location = read(data.location)
    .replace(/(?:,\s*|\s+)Pakistan$/i, "")
    .trim();
  const city = read(data.city);
  const place = [
    location,
    city && !location.toLowerCase().includes(city.toLowerCase())
      ? city
      : "",
  ].filter(Boolean).join(", ");

  const format = (value: string) =>
    value.replace(/\s+/g, " ").trim();

  const titleCase = (value: string) =>
    value.replace(/\b[a-z][a-z0-9]*/gi, word => {
      if (/^(dha|lda|fbr|btk)$/i.test(word)) {
        return word.toUpperCase();
      }
      return word.charAt(0).toUpperCase() +
        word.slice(1).toLowerCase();
    });

  const generated = format(
    [size, type, action, place ? "In " + place : ""]
      .filter(Boolean).join(" ")
  );

  /* AUTO_PROPERTY_SEO_V2 */
  const originalTitle = format(read(property.title));
  const completeDetails =
    Boolean(size) &&
    Boolean(sizeUnit || /marla|kanal|sq\.?\s*ft|square|acre/i.test(size)) &&
    Boolean(action) &&
    Boolean(location || city);

  const originalWithCity =
    originalTitle && city &&
    !originalTitle.toLowerCase().includes(city.toLowerCase()) &&
    (originalTitle + " In " + city).length <= 58
      ? originalTitle + " In " + city
      : originalTitle;

  const generatedTitle = titleCase(generated);

  const baseTitle =
    completeDetails && generatedTitle.length <= 70
      ? generatedTitle
      : originalWithCity.length >= 12
        ? titleCase(originalWithCity)
        : generatedTitle.length >= 12
          ? generatedTitle
          : "Property Listing";

  const cleanSeoTitle = baseTitle
    .replace(/\bPh\s*(\d+)\b/gi, "Phase $1")
    .replace(
      /\bIn (.+?) In (Lahore|Karachi|Islamabad|Rawalpindi|Faisalabad)\b/gi,
      "In $1 $2"
    );

  const title = cleanSeoTitle + " - Plot Visitor";

  const rawDescription = read(property.description)
    .replace(/<[^>]*>/g, " ")
    .replace(/\s+/g, " ")
    .trim();

  const fallbackDescription =
    "Explore " + baseTitle.toLowerCase() +
    ". View photos, price, property features and contact details on Plot Visitor.";

  const fullDescription = rawDescription.length >= 45
    ? rawDescription
    : fallbackDescription;

  const description = fullDescription.length > 160
    ? fullDescription.slice(0, 157).replace(/\s+\S*$/, "") + "..."
    : fullDescription;

  // Preserve each property's existing canonical identifier.
  const identifier = property.identifier || slug;
  const url =
    "https://plotvisitor.com/portal/properties/" +
    encodeURIComponent(identifier);

  return {
    title,
    description,
    alternates: { canonical: url },
    robots: { index: true, follow: true },
    openGraph: {
      type: "article",
      siteName: "Plot Visitor",
      url,
      title,
      description,
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
    },
  };
}


export default async function PropertyDetailPage({
  params,
}: PropertyDetailPageProps) {
  const {
    slug,
  } = await params

  let initialProperty: {
    id: string;
    data: Record<string, unknown>;
  } | null = null;

  try {
    const approved = await getApprovedPublicProperty(slug);

    if (approved) {
      initialProperty = {
        id: approved.id,
        data: approved.initialData,
      };
    }
  } catch (error) {
    console.error("Property server preload failed:", error);
  }

  return (
    <FirebasePropertyDetailClient
      key={slug}
      initialProperty={initialProperty}
      identifier={
        slug
      }
    />
  )
}
