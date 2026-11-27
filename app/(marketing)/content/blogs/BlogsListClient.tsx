import ArticleInfiniteList from "@/components/content/ArticleInfiniteList"

import type {
  ArticleScrollPage
} from "@/lib/firebase/article-list-server"

export default function BlogsListClient({
  initial,
  error
}: {
  initial: ArticleScrollPage
  error?: string
}) {
  return (
    <ArticleInfiniteList
      kind="blog"
      initial={initial}
      error={error}
    />
  )
}