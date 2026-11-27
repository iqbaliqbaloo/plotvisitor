import NewsAndBlogs from "./NewsAndBlogs"

import {
  getHomepageServerNews,
  getHomepageServerBlogs,
} from "@/lib/firebase/homepage-content-server"

export default async function ServerNewsAndBlogs() {
  const [news, blogs] = await Promise.allSettled([
    getHomepageServerNews(),
    getHomepageServerBlogs(),
  ])

  return (
    <NewsAndBlogs
      initialNews={
        news.status === "fulfilled" ? news.value : undefined
      }
      initialBlogs={
        blogs.status === "fulfilled" ? blogs.value : undefined
      }
    />
  )
}