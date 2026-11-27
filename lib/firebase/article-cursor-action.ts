"use server"

import {
  getArticleScrollPage,
  type ArticleKind,
  type ArticleCursor
} from "@/lib/firebase/article-list-server"

export async function loadMoreArticles(
  kind: ArticleKind,
  cursor: ArticleCursor
) {
  if (kind !== "news" && kind !== "blog") {
    throw new Error("Invalid article category.")
  }

  if (
    !cursor ||
    typeof cursor.id !== "string" ||
    !cursor.id.length ||
    cursor.id.includes("/") ||
    cursor.id.length > 1500 ||
    !Number.isSafeInteger(cursor.seconds) ||
    !Number.isSafeInteger(cursor.nanoseconds) ||
    cursor.nanoseconds < 0 ||
    cursor.nanoseconds >= 1000000000 ||
    !Number.isSafeInteger(cursor.scanned) ||
    cursor.scanned < 1 ||
    (kind === "news" && cursor.scanned >= 200)
  ) {
    throw new Error("Invalid article cursor.")
  }

  return getArticleScrollPage(kind, cursor)
}