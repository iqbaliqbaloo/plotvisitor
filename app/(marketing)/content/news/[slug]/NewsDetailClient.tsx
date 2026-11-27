import { Newspaper } from "lucide-react"
import Container from "@/components/shared/Container"
import ContentCard from "@/components/content/ContentCard"
import ArticleBody from "@/components/content/ArticleBody"
import BackButton from "@/components/shared/BackButton"

import { formatDisplayDate } from "@/lib/content-utils"
import { getPublicArticleDetail } from "@/lib/firebase/article-list-server"

export default async function NewsDetailClient({
  slug,
}: {
  slug: string
}) {
  let article

  try {
    article = await getPublicArticleDetail("news", slug)
  } catch (error) {
    console.error("Article detail loading failed:", error)

    return (
      <main className="w-full py-10 md:py-14">
        <Container>
          <BackButton
            fallbackHref="/content/news"
            label="Back to News"
          />
          <p role="alert" className="py-16 text-center text-sm text-destructive">
            Unable to load this article. Please try again.
          </p>
        </Container>
      </main>
    )
  }

  if (!article) {
    return (
      <main className="w-full py-10 md:py-14">
        <Container>
          <BackButton
            fallbackHref="/content/news"
            label="Back to News"
          />
          <p className="py-16 text-center text-sm text-muted-foreground">
            Article not found.
          </p>
        </Container>
      </main>
    )
  }

  return (
    <main className="w-full py-10 md:py-14">
      <Container>
        <div className="mx-auto flex w-full max-w-3xl flex-col gap-8">
          <BackButton
            fallbackHref="/content/news"
            label="Back to News"
          />

          <ContentCard
            variant="detail"
            href={`/content/news/${article.slug}`}
            title={article.title}
            date={article.date ? formatDisplayDate(article.date) : ""}
            imageUrl={article.imageUrl}
            icon={Newspaper}
          />

          <ArticleBody sections={article.sections} />
        </div>
      </Container>
    </main>
  )
}