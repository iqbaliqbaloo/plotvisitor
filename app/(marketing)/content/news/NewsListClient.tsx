import ArticleInfiniteList from "@/components/content/ArticleInfiniteList"

import type {
  ArticleScrollPage
} from "@/lib/firebase/article-list-server"

export default function NewsListClient({
  initial,
  error
}: {
  initial: ArticleScrollPage
  error?: string
}) {
  return (
    <ArticleInfiniteList
      kind="news"
      initial={initial}
      error={error}
    />
  )
}