"use client"

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { cn } from "@/lib/utils"

interface FilterDropdownProps {
  options: string[]
  value: string
  onChange: (value: string) => void
  ariaLabel?: string
  className?: string
}

const FilterDropdown = ({
  options,
  value,
  onChange,
  ariaLabel,
  className,
}: FilterDropdownProps) => {
  return (
    <Select
      value={value}
      onValueChange={(newValue) => {
        if (newValue !== null) onChange(newValue)
      }}
    >
      <SelectTrigger
        aria-label={ariaLabel}
        className={cn(
          "h-auto w-full justify-between rounded-full border-border px-4 py-2.5 text-sm font-medium shadow-none sm:w-auto",
          className
        )}
      >
        <SelectValue />
      </SelectTrigger>
      <SelectContent alignItemWithTrigger={false}>
        {options.map((option) => (
          <SelectItem key={option} value={option}>
            {option}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}

export default FilterDropdown
