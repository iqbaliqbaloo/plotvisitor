import { Check, X } from "lucide-react"

import { cn } from "@/lib/utils"

interface PasswordChecklistProps {
  password: string
}

const rules = [
  {
    label: "At least 8 characters",
    test: (value: string) => value.length >= 8,
  },
  {
    label: "One uppercase letter",
    test: (value: string) => /[A-Z]/.test(value),
  },
  {
    label: "One number",
    test: (value: string) => /[0-9]/.test(value),
  },
  {
    label: "One special character",
    test: (value: string) => /[^a-zA-Z0-9]/.test(value),
  },
]

const PasswordChecklist = ({ password }: PasswordChecklistProps) => {
  return (
    <ul className="grid grid-cols-1 gap-x-4 gap-y-1 sm:grid-cols-2">
      {rules.map((rule) => {
        const passed = rule.test(password)
        return (
          <li
            key={rule.label}
            className={cn(
              "flex items-center gap-1.5 text-xs transition-colors",
              passed ? "text-success" : "text-muted-foreground"
            )}
          >
            {passed ? (
              <Check className="size-3.5 shrink-0" />
            ) : (
              <X className="size-3.5 shrink-0" />
            )}
            {rule.label}
          </li>
        )
      })}
    </ul>
  )
}

export default PasswordChecklist
