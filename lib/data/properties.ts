export interface Property {
  slug: string
  title: string
  priceLacs: number
  purpose: "Sale" | "Rent"
  type: "House" | "Apartment" | "Commercial" | "Plot"
  condition: "New" | "Used"
  furnished: "Furnished" | "Unfurnished"
  area: string
  bedrooms: number
  bathrooms: number
  parking: string
  floor: string
  city: string
  location: string
  coordinates: { lat: number; lng: number }
  postedAt: string
  propertyId: string
  description: string
  imageCount: number
  featured: boolean
  dealerId: string
  views: number
  images: string[]
}

export const properties: Property[] = [
  {
    slug: "2-marla-house-chung-lahore",
    title: "2 Marla House",
    priceLacs: 70,
    purpose: "Sale",
    type: "House",
    condition: "Used",
    furnished: "Unfurnished",
    area: "2 Marla",
    bedrooms: 3,
    bathrooms: 3,
    parking: "1 Car",
    floor: "3",
    city: "Lahore",
    location: "C5GG+54W, Chung, Lahore, Punjab, Pakistan",
    coordinates: { lat: 31.4697, lng: 74.2728 },
    postedAt: "2026-07-04",
    propertyId: "22DDE22E99",
    description:
      "A well-maintained 2 Marla house in Chung, Lahore, close to major roads and everyday amenities. Ideal for a small family or as a rental investment, with easy access to schools, markets, and public transport links nearby.",
    imageCount: 10,
    featured: true,
    dealerId: "mian-atir",
    views: 1240,
    images: [
      "/dummy/prop1.jpg",
      "/dummy/prop2.jpg",
      "/dummy/prop3.jpg",
      "/dummy/prop4.jpg",

      "/dummy/prop6.jpg",
    ],
  },
  {
    slug: "5-marla-apartment-dha-karachi",
    title: "5 Marla Apartment",
    priceLacs: 145,
    purpose: "Rent",
    type: "Apartment",
    condition: "New",
    furnished: "Furnished",
    area: "5 Marla",
    bedrooms: 4,
    bathrooms: 4,
    parking: "2 Cars",
    floor: "5",
    city: "Karachi",
    location: "DHA Phase 6, Karachi, Sindh, Pakistan",
    coordinates: { lat: 24.8138, lng: 67.0345 },
    postedAt: "2026-07-15",
    propertyId: "9F3AC102B4",
    description:
      "A fully furnished 5 Marla apartment in DHA Phase 6, offering modern finishes, ample natural light, and secure covered parking for two cars. Walking distance from cafes, gyms, and grocery stores.",
    imageCount: 8,
    featured: true,
    dealerId: "sara-khan",
    views: 2830,
    images: [
      "/dummy/prop1.jpg",
      "/dummy/prop2.jpg",
      "/dummy/prop3.jpg",
      "/dummy/prop4.jpg",

      "/dummy/prop6.jpg",
    ],
  },
  {
    slug: "10-marla-commercial-plot-islamabad",
    title: "10 Marla Commercial Plot",
    priceLacs: 320,
    purpose: "Sale",
    type: "Commercial",
    condition: "New",
    furnished: "Unfurnished",
    area: "10 Marla",
    bedrooms: 0,
    bathrooms: 1,
    parking: "4 Cars",
    floor: "Ground",
    city: "Islamabad",
    location: "Blue Area, Islamabad, Pakistan",
    coordinates: { lat: 33.7106, lng: 73.0497 },
    postedAt: "2026-06-28",
    propertyId: "7C21E8904D",
    description:
      "Prime commercial plot located on Blue Area's main boulevard, suited for retail or office development. High foot traffic and excellent visibility make this an attractive investment opportunity.",
    imageCount: 6,
    featured: true,
    dealerId: "ahmed-raza",
    views: 960,
    images: ["/dummy/prop1.jpg", "/dummy/prop2.jpg", "/dummy/prop3.jpg"],
  },
  {
    slug: "1-kanal-house-gulberg-lahore",
    title: "1 Kanal House",
    priceLacs: 950,
    purpose: "Sale",
    type: "House",
    condition: "Used",
    furnished: "Furnished",
    area: "1 Kanal",
    bedrooms: 6,
    bathrooms: 6,
    parking: "3 Cars",
    floor: "2",
    city: "Lahore",
    location: "Gulberg III, Lahore, Punjab, Pakistan",
    coordinates: { lat: 31.5099, lng: 74.3436 },
    postedAt: "2026-07-10",
    propertyId: "3B88F1AA7E",
    description:
      "A spacious 1 Kanal house in the heart of Gulberg III, fully furnished with premium fixtures throughout. Features a private lawn, servant quarters, and three-car covered parking.",
    imageCount: 9,
    featured: false,
    dealerId: "bilal-hussain",
    views: 3110,
    images: ["/dummy/prop4.jpg", "/dummy/prop6.jpg"],
  },
  {
    slug: "3-bed-apartment-clifton-karachi",
    title: "3 Bed Apartment",
    priceLacs: 210,
    purpose: "Rent",
    type: "Apartment",
    condition: "New",
    furnished: "Furnished",
    area: "1800 sqft",
    bedrooms: 3,
    bathrooms: 3,
    parking: "1 Car",
    floor: "8",
    city: "Karachi",
    location: "Clifton Block 5, Karachi, Sindh, Pakistan",
    coordinates: { lat: 24.8067, lng: 67.0311 },
    postedAt: "2026-07-16",
    propertyId: "5D77C440F1",
    description:
      "Bright 3-bedroom apartment on the 8th floor with sea-facing balcony views, located in a secure Clifton high-rise with 24/7 security and backup power.",
    imageCount: 7,
    featured: false,
    dealerId: "sara-khan",
    views: 1875,
    images: [
      "/dummy/prop1.jpg",
      "/dummy/prop2.jpg",
      "/dummy/prop3.jpg",
      "/dummy/prop4.jpg",

      "/dummy/prop6.jpg",
    ],
  },
  {
    slug: "residential-plot-bahria-town-islamabad",
    title: "Residential Plot",
    priceLacs: 180,
    purpose: "Sale",
    type: "Plot",
    condition: "New",
    furnished: "Unfurnished",
    area: "10 Marla",
    bedrooms: 0,
    bathrooms: 0,
    parking: "-",
    floor: "-",
    city: "Islamabad",
    location: "Bahria Town Phase 8, Islamabad, Pakistan",
    coordinates: { lat: 33.5651, lng: 73.1601 },
    postedAt: "2026-07-01",
    propertyId: "1A99EE2C3F",
    description:
      "A ready-to-build residential plot in the well-developed Phase 8 of Bahria Town, with gas, electricity, and water connections already available at the boundary.",
    imageCount: 5,
    featured: false,
    dealerId: "ahmed-raza",
    views: 540,
    images: [
      "/dummy/prop1.jpg",
      "/dummy/prop2.jpg",
      "/dummy/prop3.jpg",
      "/dummy/prop4.jpg",

      "/dummy/prop6.jpg",
    ],
  },
  {
    slug: "commercial-shop-mall-road-lahore",
    title: "Commercial Shop",
    priceLacs: 250,
    purpose: "Rent",
    type: "Commercial",
    condition: "Used",
    furnished: "Unfurnished",
    area: "600 sqft",
    bedrooms: 0,
    bathrooms: 1,
    parking: "-",
    floor: "Ground",
    city: "Lahore",
    location: "Mall Road, Lahore, Punjab, Pakistan",
    coordinates: { lat: 31.5656, lng: 74.3142 },
    postedAt: "2026-06-20",
    propertyId: "8E44B903A2",
    description:
      "Ground floor commercial shop on Mall Road with high pedestrian and vehicle traffic, well suited for retail, banking, or showroom use.",
    imageCount: 6,
    featured: false,
    dealerId: "mian-atir",
    views: 720,
    images: [
      "/dummy/prop1.jpg",
      "/dummy/prop2.jpg",
      "/dummy/prop3.jpg",
      "/dummy/prop4.jpg",
      "/dummy/prop6.jpg",
    ],
  },
  {
    slug: "4-marla-house-johar-town-lahore",
    title: "4 Marla House",
    priceLacs: 135,
    purpose: "Sale",
    type: "House",
    condition: "New",
    furnished: "Unfurnished",
    area: "4 Marla",
    bedrooms: 3,
    bathrooms: 3,
    parking: "1 Car",
    floor: "2",
    city: "Lahore",
    location: "Johar Town, Lahore, Punjab, Pakistan",
    coordinates: { lat: 31.4697, lng: 74.2934 },
    postedAt: "2026-07-17",
    propertyId: "6F12D875C9",
    description:
      "Brand new 4 Marla double-story house in Johar Town, never occupied, with modern layout, ample ventilation, and close proximity to Emporium Mall and major schools.",
    imageCount: 10,
    featured: true,
    dealerId: "bilal-hussain",
    views: 2205,
    images: [
      "/dummy/prop1.jpg",
      "/dummy/prop2.jpg",
      "/dummy/prop3.jpg",
      "/dummy/prop4.jpg",
      "/dummy/prop6.jpg",
    ],
  },
]

export const propertyFilters = [
  "All",
  "Sale",
  "Rent",
  "House",
  "Apartment",
  "Commercial",
] as const

export type PropertyFilter = (typeof propertyFilters)[number]

export function matchesPropertyFilter(
  property: Property,
  filter: PropertyFilter
): boolean {
  if (filter === "All") return true
  if (filter === "Sale" || filter === "Rent") return property.purpose === filter
  return property.type === filter
}

export const featuredProperties = properties.filter((p) => p.featured)

export const latestProperties = [...properties].sort((a, b) =>
  b.postedAt.localeCompare(a.postedAt)
)

export function getPropertyBySlug(slug: string): Property | undefined {
  return properties.find((property) => property.slug === slug)
}

export function getPropertiesByDealer(dealerId: string): Property[] {
  return properties.filter((property) => property.dealerId === dealerId)
}

export const propertyCities = [
  "All Cities",
  ...Array.from(new Set(properties.map((property) => property.city))).sort(),
]

export const advancedListingTypes = ["All", "Buy", "Rent"] as const
export type AdvancedListingType = (typeof advancedListingTypes)[number]

export const advancedPropertyTypes = [
  "House",
  "Apartment",
  "Plot",
  "Commercial",
] as const

export const sortOptions = [
  "Newest",
  "Oldest",
  "Price Low → High",
  "Price High → Low",
  "Most Popular",
] as const
export type SortOption = (typeof sortOptions)[number]

export const bedroomOptions = ["Any", "1+", "2+", "3+", "4+"] as const
export const bathroomOptions = ["Any", "1+", "2+", "3+"] as const

export const MAX_PRICE_CRORE = 100

export interface AdvancedFilters {
  sortBy: SortOption
  listingType: AdvancedListingType
  propertyTypes: string[]
  minBedrooms: (typeof bedroomOptions)[number]
  minBathrooms: (typeof bathroomOptions)[number]
  maxPriceCrore: number
  featuredOnly: boolean
  conditions: string[]
  furnishing: string[]
}

export const defaultAdvancedFilters: AdvancedFilters = {
  sortBy: "Newest",
  listingType: "All",
  propertyTypes: [],
  minBedrooms: "Any",
  minBathrooms: "Any",
  maxPriceCrore: MAX_PRICE_CRORE,
  featuredOnly: false,
  conditions: [],
  furnishing: [],
}
