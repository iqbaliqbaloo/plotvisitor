import type { ArticleSection } from "@/lib/data/news"

interface ArticleBodyProps {
  sections: ArticleSection[]
}

const ArticleBody = ({ sections }: ArticleBodyProps) => {
  return (
    <div className="flex flex-col gap-6">
      {sections.map((section, index) => (
        <div key={index} className="flex flex-col gap-3">
          {section.heading && (
            <h2 className="text-xl font-bold text-foreground md:text-2xl">
              {section.heading}
            </h2>
          )}
          {section.paragraphs.map((paragraph, pIndex) => (
            <p
              key={pIndex}
              className="text-sm leading-relaxed text-muted-foreground md:text-base"
            >
              {paragraph}
            </p>
          ))}
        </div>
      ))}
    </div>
  )
}

export default ArticleBody
