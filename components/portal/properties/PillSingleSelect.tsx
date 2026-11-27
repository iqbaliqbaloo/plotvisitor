import FilterPill from "@/components/portal/properties/FilterPill"

interface PillSingleSelectProps {
  options: readonly string[]
  value: string
  onChange: (value: string) => void
}

const PillSingleSelect = ({
  options,
  value,
  onChange,
}: PillSingleSelectProps) => {
  return (
    <div className="flex flex-wrap gap-2">
      {options.map((option) => (
        <FilterPill
          key={option}
          label={option}
          active={value === option}
          onClick={() => onChange(option)}
        />
      ))}
    </div>
  )
}

export default PillSingleSelect
