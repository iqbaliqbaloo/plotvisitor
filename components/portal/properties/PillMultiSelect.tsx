import FilterPill from "@/components/portal/properties/FilterPill"

interface PillMultiSelectProps {
  options: readonly string[]
  value: string[]
  onChange: (value: string[]) => void
}

const PillMultiSelect = ({ options, value, onChange }: PillMultiSelectProps) => {
  const toggle = (option: string) => {
    if (value.includes(option)) {
      onChange(value.filter((item) => item !== option))
    } else {
      onChange([...value, option])
    }
  }

  return (
    <div className="flex flex-wrap gap-2">
      {options.map((option) => (
        <FilterPill
          key={option}
          label={option}
          active={value.includes(option)}
          onClick={() => toggle(option)}
        />
      ))}
    </div>
  )
}

export default PillMultiSelect
