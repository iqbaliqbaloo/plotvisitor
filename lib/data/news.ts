import { getMonthName, getYear } from "@/lib/content-utils"

export interface ArticleSection {
  heading?: string
  paragraphs: string[]
}

export interface NewsArticle {
  slug: string
  title: string
  city: string
  date: string
  readTime: string
  excerpt: string
  sections: ArticleSection[]
}

export const ALL_CITIES = "All Cities"
export const ALL_MONTHS = "All Months"

export const newsArticles: NewsArticle[] = [
  {
    slug: "china-worlds-largest-railway-network",
    title: "China Establishes the World's Largest Railway Network",
    city: "Islamabad",
    date: "2026-07-14",
    readTime: "1 min read",
    excerpt:
      "China has achieved another major milestone by establishing the world's largest railway network, now exceeding 165,000 kilometers.",
    sections: [
      {
        paragraphs: [
          "Beijing: China has achieved another major milestone by establishing the world's largest railway network. According to official data, the country's total railway network has expanded to 165,000 kilometers, while its high-speed railway network now exceeds 50,000 kilometers, making it the largest in the world.",
          "Chinese authorities said the continued expansion of railway infrastructure is aimed at improving connectivity between cities, boosting trade, and supporting economic growth. Experts believe China's advanced high-speed rail system has strengthened the country's position as a global leader in modern rail transportation.",
        ],
      },
    ],
  },
  {
    slug: "punjab-digital-tax-system",
    title: "Punjab Introduces New Digital Tax System to Simplify Payments",
    city: "Lahore",
    date: "2026-07-12",
    readTime: "2 min read",
    excerpt:
      "The Punjab government has launched a new digital tax system aimed at simplifying property tax payments for residents.",
    sections: [
      {
        paragraphs: [
          "Lahore: The Government of Punjab has rolled out a new digital tax collection system designed to simplify property tax payments across the province. The platform allows residents to calculate, verify, and pay their property taxes online without visiting a tax office.",
          "Officials say the system is expected to reduce processing delays, cut down on paperwork, and improve transparency in tax collection. The initiative is part of a broader push to digitize public services across Punjab.",
        ],
      },
    ],
  },
  {
    slug: "karachi-coastal-master-plan",
    title: "Karachi Approves New Master Plan for Coastal Development",
    city: "Karachi",
    date: "2026-06-20",
    readTime: "3 min read",
    excerpt:
      "Karachi's development authority has approved a new master plan focused on coastal infrastructure and waterfront housing.",
    sections: [
      {
        paragraphs: [
          "Karachi: The Sindh government has approved a new master plan for the city's coastal belt, outlining major investments in waterfront housing, public parks, and transport links over the next decade.",
          "The plan aims to unlock new residential and commercial development along the coastline while improving flood resilience and public access to the waterfront.",
        ],
      },
    ],
  },
  {
    slug: "islamabad-metro-bus-extension",
    title: "Islamabad Metro Bus Extension Opens to Public",
    city: "Islamabad",
    date: "2025-12-05",
    readTime: "2 min read",
    excerpt:
      "A new extension of the Islamabad Metro Bus service has opened, connecting more residential sectors to the city center.",
    sections: [
      {
        paragraphs: [
          "Islamabad: The Capital Development Authority has opened a new extension of the Metro Bus service, connecting several residential sectors directly to the city center for the first time.",
          "Officials expect the extension to ease traffic congestion and improve access to jobs and services for residents in the newly connected areas.",
        ],
      },
    ],
  },
]

export const newsCityOptions = [
  ALL_CITIES,
  ...Array.from(new Set(newsArticles.map((article) => article.city))),
]

export const newsMonthOptions = [
  ALL_MONTHS,
  ...Array.from(new Set(newsArticles.map((article) => getMonthName(article.date)))),
]

export const newsYearOptions = Array.from(
  new Set(newsArticles.map((article) => getYear(article.date)))
).sort((a, b) => Number(b) - Number(a))
