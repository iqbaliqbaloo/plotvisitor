"use client"

import { useState } from "react"

interface PropertyDescriptionProps {
  description: string
  title?: string
}

const TRUNCATE_LENGTH = 140

const PropertyDescription = ({
  description,
  title = "Description",
}: PropertyDescriptionProps) => {
  const [expanded, setExpanded] = useState(false)
  const isTruncatable = description.length > TRUNCATE_LENGTH

  return (
    <div className="flex flex-col gap-1">
      <h2 className="text-base font-bold text-foreground">{title}</h2>
      <p className="text-sm leading-relaxed text-muted-foreground">
        {expanded || !isTruncatable
          ? description
          : `${description.slice(0, TRUNCATE_LENGTH).trimEnd()}…`}
      </p>
      {isTruncatable && (
        <button
          type="button"
          onClick={() => setExpanded((prev) => !prev)}
          className="w-fit text-sm font-semibold text-primary hover:underline cursor-pointer"
        >
          {expanded ? "Show less" : "Read more"}
        </button>
      )}
    </div>
  )
}

export default PropertyDescription
