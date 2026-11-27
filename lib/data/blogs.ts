import type { ArticleSection } from "@/lib/data/news"

export interface BlogPost {
  slug: string
  title: string
  category: string
  date: string
  readTime: string
  excerpt: string
  sections: ArticleSection[]
}

export const ALL_CATEGORIES = "All Categories"

export const blogPosts: BlogPost[] = [
  {
    slug: "clifton-karachi-prime-destination",
    title: "Clifton Karachi – A Prime Destination for Real Estate Investment",
    category: "Market Insights",
    date: "2026-07-12",
    readTime: "3 min read",
    excerpt:
      "Clifton continues to attract homeowners, investors, and businesses from across Pakistan and abroad.",
    sections: [
      {
        heading: "Introduction",
        paragraphs: [
          "Clifton is one of Karachi's most prestigious and high-value real estate destinations. Renowned for its luxurious lifestyle, modern infrastructure, and strategic location, Clifton continues to attract homeowners, investors, and businesses from across Pakistan and abroad. Whether you are looking to purchase a residential property, invest in commercial real estate, or secure long-term returns, Clifton offers exceptional opportunities in one of the country's most dynamic property markets.",
        ],
      },
      {
        heading: "Why Choose Clifton?",
        paragraphs: [
          "Located along Karachi's coastline, Clifton provides convenient access to major business districts, shopping malls, educational institutions, and healthcare facilities, making it a preferred choice for families and professionals alike.",
        ],
      },
    ],
  },
  {
    slug: "gulberg-lahore-luxury-living",
    title:
      "Gulberg Lahore – A Prime Destination for Luxury Living and Smart Property Investment",
    category: "Market Insights",
    date: "2026-07-11",
    readTime: "4 min read",
    excerpt:
      "Gulberg remains one of Lahore's most sought-after neighborhoods for luxury living and smart investment.",
    sections: [
      {
        heading: "Introduction",
        paragraphs: [
          "Gulberg is widely regarded as one of Lahore's most desirable addresses, combining tree-lined streets, upscale retail, and easy access to the city's business hubs. Its blend of established housing societies and modern high-rises makes it appealing to both end-users and investors.",
        ],
      },
      {
        heading: "Investment Outlook",
        paragraphs: [
          "Property values in Gulberg have shown steady appreciation over the past decade, driven by strong rental demand and ongoing commercial development along its main boulevards.",
        ],
      },
    ],
  },
  {
    slug: "first-time-buyers-guide-pakistan",
    title: "First-Time Buyer's Guide to Purchasing Property in Pakistan",
    category: "Buying Guide",
    date: "2026-06-01",
    readTime: "5 min read",
    excerpt:
      "Everything first-time buyers need to know before purchasing their first plot or home in Pakistan.",
    sections: [
      {
        heading: "Getting Started",
        paragraphs: [
          "Buying your first property can feel overwhelming, especially with the number of legal checks, financing options, and documentation involved. This guide walks through the essential steps every first-time buyer in Pakistan should follow.",
        ],
      },
      {
        heading: "Verify Before You Buy",
        paragraphs: [
          "Always confirm a property's title, dealer credentials, and society approval status before making any payment. Working with verified listings and registered dealers significantly reduces the risk of fraud.",
        ],
      },
    ],
  },
]

export const blogCategoryOptions = [
  ALL_CATEGORIES,
  ...Array.from(new Set(blogPosts.map((post) => post.category))),
]
