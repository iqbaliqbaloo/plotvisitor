"use client"

import { useEffect, useMemo, useRef, useState } from "react"
import Link from "next/link"
import {
  ArrowRight,
  BookOpen,
  CalendarDays,
  Newspaper,
} from "lucide-react"

import {
  watchHomepageBlogs,
  watchHomepageNews,
  type LiveBlogPost,
  type LiveNewsArticle,
} from "@/lib/firebase/content"

import { formatDisplayDate } from "@/lib/content-utils"

// PV_NEWS_INSIGHTS_APPROVED_V1
// PV_NEWS_BLOGS_SIMPLE_HEADERS_V1

function useNearViewport() {
  const sectionRef = useRef<HTMLElement>(null)
  const [nearViewport, setNearViewport] = useState(false)

  useEffect(() => {
    const element = sectionRef.current
    if (!element) return

    if (!("IntersectionObserver" in window)) {
      setNearViewport(true)
      return
    }

    const observer = new IntersectionObserver(
      entries => {
        if (entries.some(entry => entry.isIntersecting)) {
          setNearViewport(true)
          observer.disconnect()
        }
      },
      { rootMargin: "600px" }
    )

    observer.observe(element)

    return () => observer.disconnect()
  }, [])

  return { sectionRef, nearViewport }
}
export default function NewsAndBlogs({
  initialNews,
  initialBlogs,
}: {
  initialNews?: LiveNewsArticle[]
  initialBlogs?: LiveBlogPost[]
} = {}) {
  const { sectionRef, nearViewport } = useNearViewport()
  const [news, setNews] = useState<LiveNewsArticle[]>(initialNews ?? [])
  const [blogs, setBlogs] = useState<LiveBlogPost[]>(initialBlogs ?? [])
  const [loadingNews, setLoadingNews] = useState(initialNews === undefined)
  const [loadingBlogs, setLoadingBlogs] = useState(initialBlogs === undefined)

  // Preserve the original real-time Firebase subscriptions
  useEffect(() => {
    if (!nearViewport) return
    const unsubscribeNews = watchHomepageNews(
      (items) => {
        setNews(items)
        setLoadingNews(false)
      },
      (error) => {
        console.error("Unable to load landing news:", error)
        setLoadingNews(false)
      }
    )

    const unsubscribeBlogs = watchHomepageBlogs(
      (items) => {
        setBlogs(items)
        setLoadingBlogs(false)
      },
      (error) => {
        console.error("Unable to load landing blogs:", error)
        setLoadingBlogs(false)
      }
    )

    return () => {
      unsubscribeNews()
      unsubscribeBlogs()
    }
  }, [nearViewport])

  const featuredNews = useMemo(() => news.slice(0, 4), [news])
  const featuredBlogs = useMemo(() => blogs.slice(0, 4), [blogs])

  const cardClass =
    "group flex min-w-0 flex-col overflow-hidden rounded-[16px] " +
    "border border-[#DCE3EC] bg-white " +
    "shadow-[0_3px_9px_rgba(11,31,58,0.06)] " +
    "transition-[border-color,box-shadow] duration-200 " +
    "hover:border-[#D5A52A] hover:shadow-[0_5px_13px_rgba(11,31,58,0.09)] " +
    "focus-visible:outline-2 focus-visible:outline-offset-2 " +
    "focus-visible:outline-[#D5A52A]"

  const imageClass =
    "absolute inset-0 h-full w-full object-cover"

  return (
    <section ref={sectionRef}
      aria-labelledby="pv-news-heading"
      className="bg-white py-4 font-sans sm:py-5"
    >
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">

        <div className="mx-auto mb-5 max-w-[1200px] text-center sm:mb-6">
  <div className="flex items-center justify-center gap-3">
    <span aria-hidden="true" className="h-px w-7 bg-[#D5A52A] sm:w-12" />
    <p className="text-[11px] font-bold uppercase tracking-[0.26em] text-[#A57416] sm:text-[12px]">News &amp; Insights</p>
    <span aria-hidden="true" className="h-px w-7 bg-[#D5A52A] sm:w-12" />
  </div>
  <h2 id="pv-news-heading" className="mt-2 pv-home-section-heading text-balance text-[23px] font-extrabold leading-[1.12] tracking-[-0.035em] text-[#0B1F3A] sm:text-[29px] lg:text-[34px]">
    Stay informed with{" "}
    <span className="relative inline-block whitespace-nowrap text-[#D5A52A]">
      PlotVisitor.
      <svg aria-hidden="true" viewBox="0 0 210 14" preserveAspectRatio="none" className="pointer-events-none absolute -bottom-3 left-0 h-3 w-full text-[#D5A52A]" fill="none">
        <path d="M5 10C65 2 146 2 205 9" stroke="currentColor" strokeWidth="4" strokeLinecap="round"/>
      </svg>
    </span>
  </h2>
  <p className="pv-home-section-description mx-auto mt-1.5 max-w-[950px] text-[12px] leading-5 text-[#64748B] sm:text-[14px]">
    Read the latest real estate news, market updates and property insights published through the PlotVisitor platform.
  </p>
</div>
{/* News and Blogs side by side on desktop */}
        <div className="grid items-start gap-4 lg:grid-cols-2">

          {/* Latest News */}
          <div className="min-w-0 rounded-2xl border border-[#E0E5ED] bg-white p-3 shadow-[0_4px_14px_rgba(11,31,58,0.05)] sm:p-4">
            <div className="mb-3 flex h-[52px] items-center justify-between rounded-[14px] bg-white pl-3 sm:pl-4">
              <div className="flex min-w-0 items-center gap-2.5">
                <Newspaper
                  className="size-5 shrink-0 text-[#D5A52A] sm:size-6"
                  aria-hidden="true"
                />
                <h3 className="truncate text-[16px] font-extrabold text-[#0B1F3A] sm:text-[19px]">
                  Latest News
                </h3>
              </div>

              <Link
                href="/content/news"
                className="group relative z-10 ml-auto inline-flex h-full shrink-0 items-center gap-2 bg-transparent px-3 text-[12px] font-bold text-[#A87510] transition-colors duration-200 hover:text-[#0B1F3A] focus-visible:outline-2 focus-visible:outline-[#D5A52A]"
              >
                View all
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            </div>

            {loadingNews ? (
              <div className="grid grid-cols-2 gap-2 sm:gap-3 lg:grid-cols-2">
                {Array.from({ length: 4 }).map((_, index) => (
                  <div
                    key={index}
                    className="h-[265px] animate-pulse rounded-[16px] bg-[#F1F4F8]"
                  />
                ))}
              </div>
            ) : featuredNews.length ? (
              <div className="grid grid-cols-2 gap-2 sm:gap-3 lg:grid-cols-2">
                {featuredNews.map((article) => (
                  <Link
                    key={article.id}
                    href={`/content/news/${article.slug}`} prefetch={false}
                    className={cardClass}
                  >
                    <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#F1F4F8]">
                      {article.imageUrl ? (
                        <img
                          src={article.imageUrl}
                          alt={article.title}
                          loading="lazy"
                          decoding="async"
                          className={imageClass}
                        />
                      ) : (
                        <Newspaper
                          className="absolute left-1/2 top-1/2 size-8 -translate-x-1/2 -translate-y-1/2 text-[#CBD5E1]"
                          aria-hidden="true"
                        />
                      )}
                    </div>

                    <div className="flex min-h-[142px] flex-1 flex-col p-3">
                      <span className="mb-2 w-fit rounded-md bg-[#FBF0D9] px-2 py-0.5 text-[9px] font-extrabold uppercase tracking-wide text-[#A87510]">
                        News
                      </span>

                      <h4 className="line-clamp-3 text-[12px] font-bold leading-[1.4] text-[#0B1F3A] transition-colors duration-200 group-hover:text-[#B98519] sm:text-[13px]">
                        {article.title}
                      </h4>

                      <div className="mt-auto flex items-center gap-1.5 pt-3 text-[10px] text-[#718096]">
                        <CalendarDays className="size-3.5 shrink-0" aria-hidden="true" />
                        <span>
                          {article.date ? formatDisplayDate(article.date) : ""}
                        </span>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            ) : (
              <div className="rounded-xl border border-[#E0E5ED] bg-white px-4 py-10 text-center text-sm text-[#64748B]">
                No published news yet.
              </div>
            )}
          </div>

          {/* Latest Blogs */}
          <div className="min-w-0 rounded-2xl border border-[#E0E5ED] bg-white p-3 shadow-[0_4px_14px_rgba(11,31,58,0.05)] sm:p-4">
            <div className="mb-3 flex h-[52px] items-center justify-between rounded-[14px] bg-white pl-3 sm:pl-4">
              <div className="flex min-w-0 items-center gap-2.5">
                <BookOpen
                  className="size-5 shrink-0 text-[#D5A52A] sm:size-6"
                  aria-hidden="true"
                />
                <h3 className="truncate text-[16px] font-extrabold text-[#0B1F3A] sm:text-[19px]">
                  Latest Blogs
                </h3>
              </div>

              <Link
                href="/content/blogs"
                className="group relative z-10 ml-auto inline-flex h-full shrink-0 items-center gap-2 bg-transparent px-3 text-[12px] font-bold text-[#A87510] transition-colors duration-200 hover:text-[#0B1F3A] focus-visible:outline-2 focus-visible:outline-[#D5A52A]"
              >
                View all
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            </div>

            {loadingBlogs ? (
              <div className="grid grid-cols-2 gap-2 sm:gap-3 lg:grid-cols-2">
                {Array.from({ length: 4 }).map((_, index) => (
                  <div
                    key={index}
                    className="h-[265px] animate-pulse rounded-[16px] bg-[#F1F4F8]"
                  />
                ))}
              </div>
            ) : featuredBlogs.length ? (
              <div className="grid grid-cols-2 gap-2 sm:gap-3 lg:grid-cols-2">
                {featuredBlogs.map((post) => (
                  <Link
                    key={post.id}
                    href={`/content/blogs/${post.slug}`} prefetch={false}
                    className={cardClass}
                  >
                    <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#F1F4F8]">
                      {post.imageUrl ? (
                        <img
                          src={post.imageUrl}
                          alt={post.title}
                          loading="lazy"
                          decoding="async"
                          className={imageClass}
                        />
                      ) : (
                        <BookOpen
                          className="absolute left-1/2 top-1/2 size-8 -translate-x-1/2 -translate-y-1/2 text-[#CBD5E1]"
                          aria-hidden="true"
                        />
                      )}
                    </div>

                    <div className="flex min-h-[142px] flex-1 flex-col p-3">
                      <span className="mb-2 w-fit rounded-md bg-[#FBF0D9] px-2 py-0.5 text-[9px] font-extrabold uppercase tracking-wide text-[#A87510]">
                        Blog
                      </span>

                      <h4 className="line-clamp-3 text-[12px] font-bold leading-[1.4] text-[#0B1F3A] transition-colors duration-200 group-hover:text-[#B98519] sm:text-[13px]">
                        {post.title}
                      </h4>

                      <div className="mt-auto flex items-center gap-1.5 pt-3 text-[10px] text-[#718096]">
                        <CalendarDays className="size-3.5 shrink-0" aria-hidden="true" />
                        <span>
                          {post.date ? formatDisplayDate(post.date) : ""}
                        </span>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            ) : (
              <div className="rounded-xl border border-[#E0E5ED] bg-white px-4 py-10 text-center text-sm text-[#64748B]">
                No published blogs yet.
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}