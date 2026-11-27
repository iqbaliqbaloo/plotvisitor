import React from 'react'

const SectionHeader = ({ title, subtitle }: { title: string, subtitle: string }) => {
  return (
    <div className="flex w-full flex-col items-center justify-center gap-2 text-center">
      <span className="md:text-sm text-xs font-semibold tracking-widest text-gold uppercase">
        {subtitle}
      </span>
      <h2 className="text-3xl font-bold text-foreground md:text-5xl">
        {title}
      </h2>
    </div>
  )
}

export default SectionHeader
